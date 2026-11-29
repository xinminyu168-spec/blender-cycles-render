package com.xs.winderosion.update;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import org.godotengine.godot.Godot;
import org.godotengine.godot.plugin.GodotPlugin;
import org.godotengine.godot.plugin.UsedByGodot;
import java.io.File;
import java.util.Arrays;

public class UpdateInstaller extends GodotPlugin {
 public UpdateInstaller(Godot godot) { super(godot); }
 @Override public String getPluginName() { return "UpdateInstaller"; }
 @UsedByGodot public String installApk(String path) {
  Activity a = getActivity();
  if (a == null) return "no_activity";
  try {
   File f = new File(path).getCanonicalFile();
   File root = new File(a.getFilesDir(),"updates").getCanonicalFile();
   if (!f.getPath().startsWith(root.getPath()+File.separator) || !f.isFile()) return "invalid_path";
   PackageManager pm = a.getPackageManager();
   int flag = PackageManager.GET_SIGNING_CERTIFICATES;
   PackageInfo next = pm.getPackageArchiveInfo(f.getPath(),flag);
   PackageInfo current = pm.getPackageInfo(a.getPackageName(),flag);
   if(next == null || !a.getPackageName().equals(next.packageName) || next.getLongVersionCode() <= current.getLongVersionCode()) return "invalid_version";
   if(next.signingInfo == null || current.signingInfo == null || !Arrays.equals(next.signingInfo.getApkContentsSigners(),current.signingInfo.getApkContentsSigners())) return "signature_mismatch";
   if(Build.VERSION.SDK_INT >= 26 && !pm.canRequestPackageInstalls()) {
    a.runOnUiThread(() -> a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+a.getPackageName()))));
    return "permission_required";
   }
   Uri uri = FileProvider.getUriForFile(a,a.getPackageName()+".updateprovider",f);
   Intent intent = new Intent(Intent.ACTION_VIEW);
   intent.setDataAndType(uri,"application/vnd.android.package-archive");
   intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
   a.runOnUiThread(() -> a.startActivity(intent));
   return "installer_requested";
  } catch(Exception e) { return "install_error"; }
 }
}
