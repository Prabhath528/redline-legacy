// runs after "cap copy": swaps Capacitor's default icon and splash for the game's
const fs=require('fs'),path=require('path'),res='android/app/src/main/res';
if(fs.existsSync(res)){
 fs.rmSync(path.join(res,'mipmap-anydpi-v26'),{recursive:true,force:true});
 for(const d of fs.readdirSync(res)){const dir=path.join(res,d);
  if(d.startsWith('mipmap-'))for(const f of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png'])fs.copyFileSync('www/icon.png',path.join(dir,f));
  if(d.startsWith('drawable')&&fs.existsSync(path.join(dir,'splash.png')))fs.copyFileSync('www/black.png',path.join(dir,'splash.png'));}
}
// sign every build with the same key, so updates install over the old app and keep the save data
const gradle='android/app/build.gradle';
if(fs.existsSync(gradle)&&fs.existsSync('debug.keystore')&&!fs.readFileSync(gradle,'utf8').includes('debug.keystore'))
 fs.appendFileSync(gradle,"\nandroid { signingConfigs { debug { storeFile file('../../debug.keystore'); storePassword 'android'; keyAlias 'androiddebugkey'; keyPassword 'android' } } }\n");
