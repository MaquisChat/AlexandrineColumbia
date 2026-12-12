import numpy as np
from scipy.optimize import least_squares
import json
from pathlib import Path

match = json.loads(Path(__file__).with_name("world.js").read_text(encoding="utf8").split("=",1)[1])["match"]
rows = match["controls"] + match["checks"]
pts = np.array([row[1:] for row in rows])
n = len(match["controls"])
def project(v):
 x,y,z,yaw,pitch,f=v
 a,b,c=(pts[:,:3]-[x,y,z]).T
 s,t=np.sin([yaw,pitch]);u,w=np.cos([yaw,pitch])
 d=a*s+b*u
 return np.array([350+f*(a*u-b*s)/(d*w+c*t),280-f*(c*w-d*t)/(d*w+c*t)]).T
def errors(v):return project(v)-pts[:,3:]
v=least_squares(lambda v:errors(v)[:n].flatten(),[-660,-280,36,.6,.01,650],bounds=([-950,-500,5,0,-.3,250],[-390,-160,110,1.5,.3,1300])).x
print("Solved ENU feet, yaw, pitch, focal pixels", v)
saved = [*match["eye"], match["yaw"], match["pitch"], match["focalPx"]]
np.testing.assert_allclose(v, saved, atol=0.01)
residuals = np.linalg.norm(errors(saved),axis=1)
for i,(row,error) in enumerate(zip(rows,residuals)):
 print("Fit" if i<n else "Check", row[0], round(error,2), "px")
print("Median fit and check errors", np.median(residuals[:n]), np.median(residuals[n:]))
