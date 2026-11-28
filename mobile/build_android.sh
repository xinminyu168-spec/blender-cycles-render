#!/usr/bin/env bash
set -euo pipefail
mkdir -p mobile-app/app/src/main/{java/com/xs/energyworld,assets}
cat > mobile-app/settings.gradle <<'EOF'
pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS); repositories { google(); mavenCentral() } }
rootProject.name = 'EnergyWorld'
include ':app'
EOF
cat > mobile-app/build.gradle <<'EOF'
plugins { id 'com.android.application' version '8.7.3' apply false }
EOF
cat > mobile-app/gradle.properties <<'EOF'
android.useAndroidX=true
org.gradle.jvmargs=-Xmx3g -Dfile.encoding=UTF-8
EOF
cat > mobile-app/app/build.gradle <<'EOF'
plugins { id 'com.android.application' }
android {
    namespace 'com.xs.energyworld'
    compileSdk 35
    defaultConfig {
        applicationId 'com.xs.energyworld'
        minSdk 26
        targetSdk 34
        versionCode 1
        versionName '1.0.0'
    }
    buildTypes { release { minifyEnabled false } }
}
dependencies { implementation 'androidx.webkit:webkit:1.12.1' }
EOF
cat > mobile-app/app/src/main/AndroidManifest.xml <<'EOF'
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
 <uses-feature android:glEsVersion="0x00030000" android:required="true"/>
 <application android:label="星核·三维场景" android:theme="@android:style/Theme.Material.NoActionBar.Fullscreen" android:hardwareAccelerated="true" android:allowBackup="false" android:supportsRtl="true">
  <activity android:name=".MainActivity" android:exported="true" android:screenOrientation="sensorLandscape" android:configChanges="orientation|screenSize|keyboardHidden">
   <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
  </activity>
 </application>
</manifest>
EOF
cat > mobile-app/app/src/main/java/com/xs/energyworld/MainActivity.java <<'EOF'
package com.xs.energyworld;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import androidx.webkit.WebViewAssetLoader;
public class MainActivity extends Activity {
 private WebView web;
 private void immersive() {
  getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 @Override public void onCreate(Bundle state) {
  super.onCreate(state); immersive();
  getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  web=new WebView(this);
  web.setBackgroundColor(0xff071020);
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setDomStorageEnabled(true);
  web.getSettings().setAllowFileAccess(false);
  web.getSettings().setAllowContentAccess(false);
  web.getSettings().setMediaPlaybackRequiresUserGesture(false);
  WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
  web.setWebViewClient(new WebViewClient() {
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r) {
    return loader.shouldInterceptRequest(r.getUrl());
   }
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r) {return !r.getUrl().getHost().equals("appassets.androidplatform.net");}
  });
  web.setWebChromeClient(new WebChromeClient());
  setContentView(web);web.loadUrl("https://appassets.androidplatform.net/assets/index.html");
 }
 @Override public void onWindowFocusChanged(boolean has){super.onWindowFocusChanged(has);if(has)immersive();}
 @Override protected void onPause(){super.onPause();if(web!=null)web.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
 @Override protected void onDestroy(){if(web!=null){web.destroy();web=null;}super.onDestroy();}
}
EOF
cat > mobile-app/app/src/main/assets/index.html <<'EOF'
<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>星核·三维场景</title>
<style>
*{box-sizing:border-box}html,body,#stage{margin:0;width:100%;height:100%;overflow:hidden;background:#071020;color:#e3eaf4;font-family:system-ui,sans-serif}canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;outline:none}#top{position:absolute;left:16px;right:16px;top:14px;display:flex;align-items:center;justify-content:space-between;pointer-events:none}#brand{font-size:15px;letter-spacing:4px;font-weight:600;text-shadow:0 1px 8px #000}#status{font-size:10px;letter-spacing:0;color:#9bc1dc;display:block;margin-top:4px}button,select{font:inherit;border:1px solid #637c96;background:#122538c9;color:#e0f2ff;border-radius:8px;padding:10px 14px;touch-action:manipulation;pointer-events:auto}#bottom{position:absolute;left:16px;bottom:16px;right:16px;display:flex;gap:8px;align-items:center;pointer-events:none}#bottom small{margin-left:auto;font-size:11px;color:#bdd2e5;text-shadow:0 1px 4px #000}#settings{position:absolute;top:59px;right:16px;width:240px;border:1px solid #56718b;padding:14px;border-radius:12px;background:#0c1c2beF;z-index:5}#settings label{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0;font-size:12px}#settings input[type=range]{width:110px}.hide{display:none!important}#loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#071020;z-index:8;padding:24px;text-align:center;color:#b5d8ef;font-size:15px}#gear{font-size:20px;padding:7px 13px}
</style></head><body><div id="stage"><div id="loading">正在初始化本地3D引擎…</div><div id="top"><div id="brand">星核 · 三维场景<span id="status">初始化</span></div><button id="gear" aria-label="设置">⚙</button></div><div id="bottom"><button id="reset">复位视角</button><button id="mode">镜头巡游</button><button id="play">暂停动画</button><small>单指旋转 · 双指缩放和平移</small></div><div id="settings" class="hide"><strong>画面设置</strong><label>画质<select id="quality"><option value="high">高画质</option><option value="smooth">流畅</option></select></label><label>雾效<input type="checkbox" id="fog" checked></label><label>曝光<input type="range" id="exposure" min="0.4" max="2" step="0.1" value="1"></label><small>本地实时渲染 · 无需网络</small></div></div><script src="scene.bundle.js"></script></body></html>
EOF
cat payload.part00 payload.part01 payload.part02 > mobile-payload.zip
sha256sum -c <(sed 's/render_payload.zip/mobile-payload.zip/' payload.sha256)
unzip -jo mobile-payload.zip P20_energy.glb local_volumes.json -d mobile-app/app/src/main/assets/
mkdir -p mobile-app/app/src/main/assets/textures
unzip -jo mobile-payload.zip textures/reflection_env.hdr -d mobile-app/app/src/main/assets/textures/
cd mobile
npm install --no-audit --no-fund --save-exact three@0.170.0 esbuild@0.24.2
./node_modules/.bin/esbuild scene.js --bundle --minify --format=iife --target=es2020 --outfile=../mobile-app/app/src/main/assets/scene.bundle.js
