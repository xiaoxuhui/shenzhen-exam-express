package com.xiaoxuhui.examexpress;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    // Keep this origin stable across updates so the game can still read its save.
    private static final String ENTRY = "https://appassets.androidplatform.net/assets/index.html";
    private static final String REPORT = "https://38.47.238.74/pengcheng/api/report";
    private static final String POLICY = "default-src 'none'; script-src 'unsafe-inline'; "
            + "style-src 'unsafe-inline'; img-src data:; media-src data:; form-action 'none'; "
            + "base-uri 'none'; connect-src " + REPORT;
    private WebView game;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        setContentView(game);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        // The bundled document can only connect to the report endpoint.
        settings.setBlockNetworkLoads(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        game.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (request.isForMainFrame() && ENTRY.equals(url) && "GET".equals(request.getMethod())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", 200, "OK",
                                Collections.singletonMap("Content-Security-Policy", POLICY),
                                getAssets().open("index.html"));
                    } catch (IOException missingAsset) {
                        runOnUiThread(() -> Toast.makeText(MainActivity.this,
                                "无法读取题库，请重新安装应用。", Toast.LENGTH_LONG).show());
                    }
                }
                if (!request.isForMainFrame() && REPORT.equals(url)
                        && ("OPTIONS".equals(request.getMethod()) || "POST".equals(request.getMethod()))) {
                    return null;
                }
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null, null);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (ENTRY.equals(uri.toString())) return false;
                if (request.isForMainFrame() && "https".equals(uri.getScheme())
                        && "szeb.sz.gov.cn".equals(uri.getEncodedAuthority())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (ActivityNotFoundException unavailable) {
                        Toast.makeText(MainActivity.this, "未找到可用浏览器", Toast.LENGTH_SHORT).show();
                    }
                }
                return true;
            }
        });
        game.loadUrl(ENTRY);
    }

    @Override
    public void onBackPressed() {
        game.evaluateJavascript("typeof window.gameBack === 'function' && window.gameBack()", result -> {
            if (!"true".equals(result) && !isDestroyed()) finish();
        });
    }

    @Override
    protected void onPause() {
        game.evaluateJavascript("document.querySelectorAll('audio').forEach(a => a.pause())", null);
        game.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        game.onResume();
    }

    @Override
    protected void onDestroy() {
        ((android.view.ViewGroup) game.getParent()).removeView(game);
        game.destroy();
        super.onDestroy();
    }
}
