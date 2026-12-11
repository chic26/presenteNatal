unit uRoseGenerator;

interface

uses
  System.SysUtils, System.Math, uNatalTypes;

type
  { Classe responsável pelo cálculo paramétrico das pétalas da Rosa 3D }
  TRoseGenerator = class
  private
    FRoseHeight: Double;
    FBaseSize: Double;
  public
    constructor Create(const ARoseHeight, ABaseSize: Double);
    function GenerateRing(const APetalCount, ALayer: Integer; const ARadius: Double): TPetalArray;
    function ExportToJSON: string;
  end;

implementation

constructor TRoseGenerator.Create(const ARoseHeight, ABaseSize: Double);
begin
  inherited Create;
  FRoseHeight := ARoseHeight;
  FBaseSize := ABaseSize;
end;

function TRoseGenerator.GenerateRing(const APetalCount, ALayer: Integer; const ARadius: Double): TPetalArray;
var
  I: Integer;
begin
  SetLength(Result, APetalCount);
  for I := 0 to APetalCount - 1 do
  begin
    Result[I].AngleRad := (I / APetalCount) * 2.0 * Pi + (ALayer * 0.19);
    Result[I].Radius := ARadius;
    Result[I].ScaleX := FBaseSize * 0.43;
    Result[I].ScaleY := FBaseSize * 0.55;
    Result[I].ScaleZ := FBaseSize * 0.24;
    Result[I].LayerIndex := ALayer;
  end;
end;

function TRoseGenerator.ExportToJSON: string;
var
  Ring: TPetalArray;
begin
  Ring := GenerateRing(18, 0, FBaseSize * 0.34);
  Result := Format('{"roseHeight": %.2f, "petalCount": %d}', [FRoseHeight, Length(Ring)]);
end;

end.
