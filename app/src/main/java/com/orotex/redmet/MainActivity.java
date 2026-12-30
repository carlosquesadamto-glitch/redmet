package com.orotex.redmet;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.MimeTypeMap;
import android.webkit.PermissionRequest;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** REDMET · Orotex — el portal web dentro de una app Android. */
public class MainActivity extends Activity {

    static final String INICIO = "https://carlosquesadamto-glitch.github.io/redmet/#inicio";
    static final String HOST_PORTAL = "carlosquesadamto-glitch.github.io";
    static final int REQ_ARCHIVO = 10, REQ_CAMARA_ARCHIVO = 11, REQ_CAMARA_WEB = 12, REQ_ESCRIBIR = 13;

    WebView web;
    ValueCallback<Uri[]> callbackArchivo;
    WebChromeClient.FileChooserParams paramsArchivo;
    Uri fotoCamara;
    PermissionRequest permisoWebPendiente;
    byte[] pendienteDatos; String pendienteNombre, pendienteTipo;
    boolean errorCarga = false;

    // Se ejecuta en todas las páginas y marcos: descarga los archivos "blob:" / "data:" (PDF, Excel, fotos) a través de la app.
    static final String SCRIPT_DESCARGAS =
        "(function(){if(window.__rmAnd||typeof RedmetAndroid==='undefined')return;window.__rmAnd=1;" +
        "function env(u,n){try{fetch(u).then(function(r){return r.blob();}).then(function(b){var f=new FileReader();" +
        "f.onload=function(){RedmetAndroid.postMessage(JSON.stringify({nombre:n||'',tipo:b.type||'',datos:String(f.result).split(',')[1]||''}));};" +
        "f.readAsDataURL(b);}).catch(function(){});}catch(e){}}" +
        "function es(h){h=String(h||'');return h.indexOf('blob:')===0||h.indexOf('data:')===0;}" +
        "document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');" +
        "if(a&&es(a.href)){e.preventDefault();e.stopPropagation();env(a.href,a.getAttribute('download')||'');}},true);" +
        "var oc=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(es(this.href)){env(this.href,this.getAttribute('download')||'');return;}return oc.apply(this,arguments);};" +
        "var wo=window.open;window.open=function(u){if(es(u)){env(u,'');return null;}return wo.apply(window,arguments);};" +
        "})();";

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0E1A2B"));
        FrameLayout raiz = new FrameLayout(this);
        raiz.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(raiz);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setUserAgentString(s.getUserAgentString() + " REDMETAndroid/1");

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(web, true);

        Set<String> origenes = new HashSet<>(Arrays.asList(
            "https://" + HOST_PORTAL, "https://script.google.com", "https://*.googleusercontent.com"));
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "RedmetAndroid", origenes, new WebViewCompat.WebMessageListener() {
                @Override
                public void onPostMessage(WebView v, WebMessageCompat m, Uri origen, boolean principal, JavaScriptReplyProxy r) {
                    recibirArchivo(m.getData());
                }
            });
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(web, SCRIPT_DESCARGAS, origenes);
        }

        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new Chrome());
        web.setDownloadListener((url, ua, disp, mime, largo) -> descargarUrl(url, ua, disp, mime));

        if (estado != null) web.restoreState(estado);
        else web.loadUrl(urlDe(getIntent()));
    }

    String urlDe(Intent i) {
        Uri d = i != null ? i.getData() : null;
        if (d != null && HOST_PORTAL.equals(d.getHost())) return d.toString();
        return INICIO;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (i.getData() != null) web.loadUrl(urlDe(i));
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    @Override
    protected void onPause() { super.onPause(); CookieManager.getInstance().flush(); }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    // ------------------------------------------------------------ navegación
    boolean esDelPortal(Uri u) {
        String h = u.getHost();
        return "https".equals(u.getScheme()) && h != null && h.equals(HOST_PORTAL) && String.valueOf(u.getPath()).startsWith("/redmet");
    }

    void abrirFuera(Uri u) {
        try {
            Intent i = "intent".equals(u.getScheme()) ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME) : new Intent(Intent.ACTION_VIEW, u);
            i.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "No hay una app para abrir este enlace", Toast.LENGTH_SHORT).show();
        }
    }

    class Cliente extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String sc = String.valueOf(u.getScheme());
            if (!sc.equals("http") && !sc.equals("https")) { abrirFuera(u); return true; }
            if (r.isForMainFrame() && !esDelPortal(u)) { abrirFuera(u); return true; }
            return false;
        }

        @Override
        public void onPageStarted(WebView v, String url, Bitmap f) { errorCarga = false; }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame() || errorCarga) return;
            errorCarga = true;
            String html = "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head>" +
                "<body style='background:#0e1a2b;color:#e8eef6;font-family:sans-serif;text-align:center;padding:60px 24px'>" +
                "<h2>Sin conexión</h2><p>No se pudo abrir REDMET. Revise el internet del teléfono.</p>" +
                "<button onclick=\"location.href='" + INICIO + "'\" style='margin-top:18px;padding:12px 26px;border:0;border-radius:10px;background:#f2a33a;color:#0a1422;font-weight:700;font-size:16px'>Reintentar</button></body></html>";
            v.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
        }
    }

    class Chrome extends WebChromeClient {
        // window.open / target=_blank: los enlaces externos (Telegram, Drive...) se abren fuera de la app
        @Override
        public boolean onCreateWindow(WebView v, boolean dialogo, boolean gesto, Message msg) {
            WebView temp = new WebView(MainActivity.this);
            temp.setWebViewClient(new WebViewClient() {
                boolean listo = false;
                void manejar(Uri u) {
                    if (listo) return; listo = true;
                    if (esDelPortal(u)) web.loadUrl(u.toString()); else abrirFuera(u);
                    temp.post(temp::destroy);
                }
                @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { manejar(r.getUrl()); return true; }
                @Override public void onPageStarted(WebView w, String url, Bitmap f) { if (url != null && !url.equals("about:blank")) manejar(Uri.parse(url)); }
            });
            ((WebView.WebViewTransport) msg.obj).setWebView(temp);
            msg.sendToTarget();
            return true;
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (callbackArchivo != null) callbackArchivo.onReceiveValue(null);
            callbackArchivo = cb; paramsArchivo = p;
            if (aceptaImagen(p) && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMARA_ARCHIVO);
            } else abrirSelector();
            return true;
        }

        @Override
        public void onPermissionRequest(PermissionRequest r) {
            runOnUiThread(() -> {
                List<String> pide = Arrays.asList(r.getResources());
                if (pide.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) {
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                    } else {
                        permisoWebPendiente = r;
                        requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMARA_WEB);
                    }
                } else r.deny();
            });
        }
    }

    // ------------------------------------------------------------ subir archivos y fotos
    boolean aceptaImagen(WebChromeClient.FileChooserParams p) {
        String[] a = p.getAcceptTypes();
        if (a == null || a.length == 0) return true;
        for (String t : a) if (t == null || t.isEmpty() || t.startsWith("image") || t.equals("*/*")) return true;
        return false;
    }

    void abrirSelector() {
        WebChromeClient.FileChooserParams p = paramsArchivo;
        Intent archivos;
        try { archivos = p.createIntent(); } catch (Exception e) { archivos = new Intent(Intent.ACTION_GET_CONTENT).setType("*/*"); }
        archivos.addCategory(Intent.CATEGORY_OPENABLE);
        if (p.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) archivos.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        String[] tipos = p.getAcceptTypes();
        if (tipos != null && tipos.length > 1) {
            ArrayList<String> ts = new ArrayList<>();
            for (String t : tipos) for (String x : t.split(",")) { x = x.trim(); if (!x.isEmpty()) ts.add(x.startsWith(".") ? mimeDeExt(x.substring(1)) : x); }
            archivos.setType("*/*");
            archivos.putExtra(Intent.EXTRA_MIME_TYPES, ts.toArray(new String[0]));
        }
        List<Intent> extras = new ArrayList<>();
        fotoCamara = null;
        if (aceptaImagen(p) && checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            try {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Images.Media.DISPLAY_NAME, "REDMET_" + System.currentTimeMillis() + ".jpg");
                cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                if (Build.VERSION.SDK_INT >= 29) cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/REDMET");
                fotoCamara = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, fotoCamara);
                cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                extras.add(cam);
            } catch (Exception e) { fotoCamara = null; }
        }
        Intent sel = Intent.createChooser(archivos, "Elegir archivo");
        if (!extras.isEmpty()) sel.putExtra(Intent.EXTRA_INITIAL_INTENTS, extras.toArray(new Intent[0]));
        if (p.isCaptureEnabled() && !extras.isEmpty()) sel = extras.get(0);
        try { startActivityForResult(sel, REQ_ARCHIVO); }
        catch (ActivityNotFoundException e) { callbackArchivo.onReceiveValue(null); callbackArchivo = null; }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != REQ_ARCHIVO || callbackArchivo == null) return;
        Uri[] r = null;
        if (res == RESULT_OK) {
            if (data != null && data.getClipData() != null) {
                int n = data.getClipData().getItemCount(); r = new Uri[n];
                for (int i = 0; i < n; i++) r[i] = data.getClipData().getItemAt(i).getUri();
            } else if (data != null && data.getData() != null) r = new Uri[]{data.getData()};
            else if (fotoCamara != null) r = new Uri[]{fotoCamara};
        }
        if (r == null && fotoCamara != null) { try { getContentResolver().delete(fotoCamara, null, null); } catch (Exception e) {} }
        callbackArchivo.onReceiveValue(r);
        callbackArchivo = null;
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (req == REQ_CAMARA_ARCHIVO && callbackArchivo != null) abrirSelector();
        else if (req == REQ_CAMARA_WEB && permisoWebPendiente != null) {
            if (ok) permisoWebPendiente.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else permisoWebPendiente.deny();
            permisoWebPendiente = null;
        } else if (req == REQ_ESCRIBIR && pendienteDatos != null) {
            if (ok) guardar(pendienteDatos, pendienteNombre, pendienteTipo);
            pendienteDatos = null;
        }
    }

    // ------------------------------------------------------------ descargas
    static String mimeDeExt(String ext) {
        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext.toLowerCase());
        return m != null ? m : "application/octet-stream";
    }

    void recibirArchivo(String json) {
        try {
            JSONObject o = new JSONObject(json);
            byte[] datos = Base64.decode(o.optString("datos"), Base64.DEFAULT);
            String tipo = o.optString("tipo");
            if (tipo.isEmpty()) tipo = "application/octet-stream";
            String nombre = o.optString("nombre");
            if (nombre.isEmpty()) {
                String ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(tipo);
                nombre = "REDMET_" + System.currentTimeMillis() + (ext != null ? "." + ext : "");
            }
            final String n = nombre.replaceAll("[\\\\/:*?\"<>|]", "_"), t = tipo;
            if ("compartir".equals(o.optString("accion"))) { runOnUiThread(() -> compartir(datos, n, t)); return; }
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                    pendienteDatos = datos; pendienteNombre = n; pendienteTipo = t;
                    requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_ESCRIBIR);
                } else guardar(datos, n, t);
            });
        } catch (Exception e) {
            runOnUiThread(() -> Toast.makeText(this, "No se pudo descargar el archivo", Toast.LENGTH_SHORT).show());
        }
    }

    // Menú nativo "Compartir" (WhatsApp, correo, Drive...) con el archivo generado en la página
    void compartir(byte[] datos, String nombre, String tipo) {
        try {
            File dir = new File(getCacheDir(), "compartir");
            dir.mkdirs();
            File[] viejos = dir.listFiles();
            if (viejos != null) for (File v : viejos) v.delete();
            File f = new File(dir, nombre);
            try (FileOutputStream os = new FileOutputStream(f)) { os.write(datos); }
            Uri uri = FileProvider.getUriForFile(this, getPackageName() + ".archivos", f);
            Intent i = new Intent(Intent.ACTION_SEND).setType(tipo)
                .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_SUBJECT, nombre)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(i, "Compartir " + nombre));
        } catch (Exception e) {
            Toast.makeText(this, "No se pudo compartir el archivo", Toast.LENGTH_SHORT).show();
        }
    }

    void guardar(byte[] datos, String nombre, String tipo) {
        try {
            Uri destino;
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, nombre);
                cv.put(MediaStore.Downloads.MIME_TYPE, tipo);
                cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/REDMET");
                destino = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                try (OutputStream os = getContentResolver().openOutputStream(destino)) { os.write(datos); }
            } else {
                File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "REDMET");
                dir.mkdirs();
                File f = new File(dir, nombre);
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(datos); }
                destino = null;
            }
            Toast.makeText(this, "Guardado en Descargas/REDMET: " + nombre, Toast.LENGTH_LONG).show();
            if (destino != null) {
                Intent ver = new Intent(Intent.ACTION_VIEW).setDataAndType(destino, tipo).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try { startActivity(ver); } catch (ActivityNotFoundException e) { /* sin app para abrirlo: queda en Descargas */ }
            }
        } catch (Exception e) {
            Toast.makeText(this, "No se pudo guardar el archivo", Toast.LENGTH_SHORT).show();
        }
    }

    void descargarUrl(String url, String ua, String disp, String mime) {
        if (url == null || !(url.startsWith("http://") || url.startsWith("https://"))) return;   // blob/data: los maneja el script
        try {
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            String nombre = URLUtil.guessFileName(url, disp, mime);
            r.setMimeType(mime);
            r.addRequestHeader("Cookie", CookieManager.getInstance().getCookie(url));
            r.addRequestHeader("User-Agent", ua);
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "REDMET/" + nombre);
            ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(r);
            Toast.makeText(this, "Descargando " + nombre, Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            abrirFuera(Uri.parse(url));
        }
    }
}
