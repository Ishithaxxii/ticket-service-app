const {app, BrowserWindow} = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

function createWindow(){
    const window = new BrowserWindow({
        width:1000,
        height:700,
        webPreferences:{
            nodeIntegration :true,
        },
    });

    window.loadURL(
        isDev
        ?'http://localhost:3000'
        : `file://${path.join(__dirname, '../build/index.html')}`
    );
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});