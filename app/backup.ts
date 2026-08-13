import { Directory, File, Paths } from 'expo-file-system';

export const handleBackupData = async () => {
    try {
      const diaryDir = new Directory(Paths.document.uri + "App/");
      const notesDir = new Directory(Paths.document.uri + "/Ideas");
      if (!(await diaryDir.exists)||!(await notesDir.exists)) {
        return;
      }
      const backupDir = await Directory.pickDirectoryAsync();
      if (!backupDir) return; 
      for (const file of backupDir.list()){
        file.delete()
      }
      const journalEntries = await diaryDir.list();
      const diaryBackupDir = backupDir.createDirectory('Journal');
      for (const item of journalEntries) {
        if (item instanceof File) {
          let mimeType = 'application/octet-stream';
          if (item.name.endsWith('.json')) mimeType = 'application/json';
          if (item.name.endsWith('.jpg') || item.name.endsWith('.jpeg')) mimeType = 'image/jpeg';
          const newFile = diaryBackupDir.createFile(item.name,mimeType);
          const data = await item.bytes(); 
          await newFile.write(data);
        }}
      const notes =  await notesDir.list();
      const notesBackupDir = backupDir.createDirectory('Notes'); 
      for (const item of notes) {
        if (item instanceof File) {
          let mimeType ='application/json';
          const newFile = notesBackupDir.createFile(item.name,mimeType);
          const data = await item.bytes(); 
          await newFile.write(data);
        }}
    } catch (err) {
      console.error(err);
    }};

export const restoreData = async () => {
    try {
      const diaryDir = new Directory(Paths.document.uri + "App/");
      const notesDir = new Directory(Paths.document.uri + "/Ideas");
      const backupDir = await Directory.pickDirectoryAsync();
      if (!backupDir) return; 

      for(const dir of backupDir.list()){
        if(dir instanceof Directory && dir.name === 'Journal'){     
        for (const item of dir.list()) {
            if (item instanceof File) {
                const newFile = new File(diaryDir.uri+item.name);
                if(newFile.exists)return
                const data = await item.bytes(); 
                await newFile.write(data);
            }}
        }
        else if(dir instanceof Directory && dir.name === 'Notes'){
            for (const item of dir.list()) {
                if (item instanceof File) {
                console.log(item.uri);
                const newFile = new File(notesDir.uri+item.name);
                console.log(newFile.uri,notesDir.uri);
                const data = await item.bytes(); 
                await newFile.write(data);
                }}
        }
      }
    } catch (err) {
      console.error(err);
    }};