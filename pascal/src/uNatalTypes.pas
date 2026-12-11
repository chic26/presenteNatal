unit uNatalTypes;

interface

type
  TVector3D = record
    X, Y, Z: Double;
  end;

  TPetalSpec = record
    AngleRad: Double;
    Radius: Double;
    ScaleX, ScaleY, ScaleZ: Double;
    LayerIndex: Integer;
  end;

  TPetalArray = array of TPetalSpec;

implementation

end.
