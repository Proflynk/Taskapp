; ============================================================================
;  TaskForge - Inno Setup installer script
;  Builds: dist\TaskForge-Setup.exe
;  Requires: Inno Setup 6.x  (https://jrsoftware.org/isinfo.php)
; ============================================================================

#define MyAppName        "TaskForge"
#define MyAppVersion     "1.0.0"
#define MyAppPublisher   "TaskForge"
#define MyAppURL         "https://taskforge.app"
#define MyAppExeName     "start.bat"
#define ProjectRoot      "..\.."        ; relative to this .iss file

[Setup]
AppId={{A8C9F2E1-4F3B-4E7C-9F0A-2D1E5B7C8A3F}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes
LicenseFile=LICENSE.txt
InfoBeforeFile=README_BEFORE.txt
PrivilegesRequired=admin
PrivilegesRequiredOverridesAllowed=dialog
OutputDir=dist
OutputBaseFilename=TaskForge-Setup-{#MyAppVersion}
SetupIconFile=assets\taskforge.ico
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\windows\assets\taskforge.ico
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional shortcuts:"
Name: "startmenu"; Description: "Add to Start Menu"; GroupDescription: "Additional shortcuts:"; Flags: checkedonce

[Files]
; --- App source ---
; Copy the whole project, but skip dev/build artifacts.
Source: "{#ProjectRoot}\backend\*";  DestDir: "{app}\backend";  Flags: recursesubdirs createallsubdirs ignoreversion; Excludes: "*.pyc,__pycache__,.venv,*.log"
Source: "{#ProjectRoot}\frontend\*"; DestDir: "{app}\frontend"; Flags: recursesubdirs createallsubdirs ignoreversion; Excludes: "node_modules,build,.cache,*.log"
Source: "{#ProjectRoot}\windows\*";  DestDir: "{app}\windows";  Flags: recursesubdirs createallsubdirs ignoreversion
Source: "{#ProjectRoot}\docker-compose.yml"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#ProjectRoot}\README.md";          DestDir: "{app}"; Flags: ignoreversion
Source: "{#ProjectRoot}\WINDOWS_INSTALL.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Start {#MyAppName}";     Filename: "{app}\windows\start.bat";     IconFilename: "{app}\windows\assets\taskforge.ico"
Name: "{group}\Stop {#MyAppName}";      Filename: "{app}\windows\stop.bat";      IconFilename: "{app}\windows\assets\taskforge.ico"
Name: "{group}\TaskForge in browser";   Filename: "http://localhost:3000";       IconFilename: "{app}\windows\assets\taskforge.ico"
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}";     Filename: "{app}\windows\start.bat";     IconFilename: "{app}\windows\assets\taskforge.ico"; Tasks: desktopicon

[Run]
; Run the first-time installer (builds Docker images, starts containers, opens browser)
Filename: "{app}\windows\install.bat"; Description: "Set up Docker images and launch TaskForge"; Flags: postinstall nowait shellexec runascurrentuser

[UninstallRun]
; Tear down containers and volumes on uninstall
Filename: "{cmd}"; Parameters: "/C ""docker compose -f """"{app}\docker-compose.yml"""" down -v --rmi local"""; Flags: runhidden; RunOnceId: "DockerCleanup"

[Code]
function IsDockerInstalled(): Boolean;
var
  ResultCode: Integer;
begin
  Result := Exec(ExpandConstant('{cmd}'), '/C where docker >nul 2>&1', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0);
end;

function InitializeSetup(): Boolean;
var
  Msg: string;
  Answer: Integer;
begin
  Result := True;
  if not IsDockerInstalled() then
  begin
    Msg :=
      'Docker Desktop was not detected on this PC.' #13#10 #13#10 +
      'TaskForge needs Docker Desktop to run.' #13#10 #13#10 +
      'Click YES to open the Docker download page now, then re-run this installer after Docker is installed and running.' #13#10 #13#10 +
      'Click NO to continue anyway (advanced users only).';
    Answer := MsgBox(Msg, mbConfirmation, MB_YESNO);
    if Answer = IDYES then
    begin
      ShellExec('open', 'https://www.docker.com/products/docker-desktop/', '', '', SW_SHOWNORMAL, ewNoWait, Answer);
      Result := False;
    end;
  end;
end;
