"""Hand-keyed joint performance. Angles are screen-space degrees.

Toes are absolute ground offsets. Body shifts are separate so a pivot or a
weight transfer does not drag a planted foot.
"""
from dataclasses import dataclass
from math import sin, cos, pi

@dataclass(frozen=True)
class Key:
    body: tuple = (0,0,0)
    neck: float = 0
    arms: tuple = (-8,-8, -10,-10)
    toes: tuple = (0,0,0,0)
    tail: float = 0
    spark: float = 0
    mood: str = "ready"


def idle(i):
    t=i*2*pi/8; w=sin(t)
    return Key((0,-1.9*w,.6*w),-.6*w,(-8-3*w,-8-2*w,-10+2*w,-10+w),
               (0,0,0,0),5*sin(t-.35),0,'blink' if i==6 else 'ready')


def walk(i):
    # Key contacts alternate, followed by a passing knee and a lifted swing
    # foot. A small vertical bob occurs twice per stride.
    t=2*pi*i/8; w=cos(t); passing=sin(t)
    # Positive passing means near leg moves backward on the floor.
    near_lift=-max(0,-passing)*15;far_lift=-max(0,passing)*15
    return Key((1,1-3.5*cos(2*t),2.2),-.8+1.1*cos(2*t),
               (-3+29*w,-8-7*passing,-14-28*w,-10+7*passing),
               (21*w,near_lift,-21*w,far_lift),7*sin(t+.3),0,"ready")
