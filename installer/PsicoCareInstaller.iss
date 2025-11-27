[Setup]
AppName=PsicoCare API
AppVersion=1.0
DefaultDirName={pf}\PsicoCare
DefaultGroupName=PsicoCare
OutputDir=.
OutputBaseFilename=PsicoCareInstaller
Compression=lzma
SolidCompression=yes

[Languages]
Name: "portuguese"; MessagesFile: "compiler:Languages\Portuguese.isl"

[Files]
; O script assume que você executou build_release.ps1 e que os artefatos estão em installer\release
Source: "release\psicocare-api.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "release\.env.example"; DestDir: "{app}"; Flags: ignoreversion
Source: "release\schema.sql"; DestDir: "{app}\database"; Flags: ignoreversion createallsubdirs

[Icons]
Name: "{group}\Iniciar PsicoCare API"; Filename: "{app}\psicocare-api.exe"
Name: "{group}\Desinstalar PsicoCare"; Filename: "{uninstallexe}"

[Run]
; Executa o binário após a instalação (opcional)
Filename: "{app}\psicocare-api.exe"; Description: "Iniciar PsicoCare API"; Flags: nowait postinstall skipifsilent
