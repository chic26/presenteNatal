unit uNatalWebHost;

interface

uses
  System.SysUtils, uRoseGenerator;

type
  { Classe que orquestra a cena híbrida Desktop (Direct3D/WebView2 + MP3) }
  TNatalWebHost = class
  private
    FIndexHtmlPath: string;
    FAudioMp3Path: string;
    FRoseEngine: TRoseGenerator;
  public
    constructor Create(const AIndexHtmlPath, AAudioMp3Path: string);
    destructor Destroy; override;
    procedure InitializeScene;
    procedure PlayChristmasAudio;
  end;

implementation

constructor TNatalWebHost.Create(const AIndexHtmlPath, AAudioMp3Path: string);
begin
  inherited Create;
  FIndexHtmlPath := AIndexHtmlPath;
  FAudioMp3Path := AAudioMp3Path;
  FRoseEngine := TRoseGenerator.Create(43.0, 9.4);
end;

destructor TNatalWebHost.Destroy;
begin
  FRoseEngine.Free;
  inherited Destroy;
end;

procedure TNatalWebHost.InitializeScene;
var
  RosePayload: string;
begin
  RosePayload := FRoseEngine.ExportToJSON;
  WriteLn('Carregando palco WebGL: ', FIndexHtmlPath);
  WriteLn('Parametros geometricos enviados: ', RosePayload);
end;

procedure TNatalWebHost.PlayChristmasAudio;
begin
  WriteLn('Reproduzindo trilha MP3: ', FAudioMp3Path);
end;

end.
