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

public final class MainActivity extends Activity {
    // Keep this origin stable across updates so the game can still read its save.
    private static final String ENTRY = "https://appassets.androidplatform.net/assets/index.html";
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
        settings.setBlockNetworkLoads(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        game.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (ENTRY.equals(request.getUrl().toString())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8", getAssets().open("index.html"));
                    } catch (IOException missingAsset) {
                        runOnUiThread(() -> Toast.makeText(MainActivity.this,
                                "无法读取题库，请重新安装应用。", Toast.LENGTH_LONG).show());
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (ENTRY.equals(uri.toString())) return false;
                if (request.isForMainFrame() && "https".equals(uri.getScheme())
                        && ("szeb.sz.gov.cn".equals(uri.getEncodedAuthority())
                            || ("pengcheng-express.xiaoxuhui84.chatgpt.site".equals(uri.getEncodedAuthority())
                                && "/feedback".equals(uri.getEncodedPath()) && uri.getQuery() == null))) {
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
