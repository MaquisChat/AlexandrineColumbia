import numpy as np
from scipy.optimize import least_squares
import json
from pathlib import Path

world = json.loads(Path(__file__).with_name("world.js").read_text(encoding="utf8").split("=",1)[1])
def solve(match,initial,limits):
    width,height=match["size"]
    rows = match["controls"] + match["checks"]
    pts = np.array([row[1:] for row in rows])
    n = len(match["controls"])
    def project(v):
     if 'shiftY' in match:
      x,y,z,yaw,f,shift=v
      pitch=0
     else:
      x,y,z,yaw,pitch,f=v
      shift=0
     a,b,c=(pts[:,:3]-[x,y,z]).T
     s,t=np.sin([yaw,pitch]);u,w=np.cos([yaw,pitch])
     d=a*s+b*u
     return np.array([width/2+f*(a*u-b*s)/(d*w+c*t),height*(.5+shift)-f*(c*w-d*t)/(d*w+c*t)]).T
    def errors(v):return project(v)-pts[:,3:]
    v=least_squares(lambda v:errors(v)[:n].flatten(),initial,bounds=limits).x
    print(match['id'], 'ENU feet, yaw,', 'focal pixels, vertical shift' if 'shiftY' in match else 'pitch, focal pixels', v)
    saved = [*match["eye"], match["yaw"], match["pitch"], match["focalPx"]]
    if 'shiftY' in match:
        saved = [*match['eye'],match['yaw'],match['focalPx'],match['shiftY']]
    np.testing.assert_allclose(v, saved, atol=0.01)
    residuals = np.linalg.norm(errors(saved),axis=1)
    for i,(row,error) in enumerate(zip(rows,residuals)):
     print("Fit" if i<n else "Check", row[0], round(error,2), "px")
    print("Median fit and check errors", np.median(residuals[:n]), np.median(residuals[n:]))

solve(world["match"],[-660,-280,36,.6,.01,650],([-950,-500,5,0,-.3,250],[-390,-160,110,1.5,.3,1300]))
solve(world["westMatch"], [765,-40,70,-1.5,-.02,1050],
      ([745,-180,5,-2,-.4,350],[769,0,130,-1,.4,1800]))
solve(world["eastMatch"], [-950,-30,75,1.54,-.1,1000],
      ([-950,-100,40,1.3,-.5,500],[-907,100,180,1.8,.3,1600]))

# Level verticals in P2-011. Estimate the principal point height in
# frame heights instead of tilting the camera to center the opening.
solve(world['interiorMatch'], [55,536.5,6,1.57,1100,.2],
      ([42,533.5,4,1.47,300,0],[75,539.5,10,1.67,1800,.49]))
