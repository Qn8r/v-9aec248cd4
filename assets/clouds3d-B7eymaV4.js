import{W as T,U as w,R as C,L as l,a as n,O as S,M as b,P as z,S as R,b as h,G as p,c as q,C as k,H as F,d as H}from"./index-QMPFE8Sz.js";const v=4096,d=1024,f=64,i=64,m="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",N=`precision highp float; precision highp int; varying vec2 vUv; uniform float uZ;
uint hh(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v.x^v.y^v.z; }
vec3 h3(ivec3 c, int f){ uvec3 u=uvec3((c%f+f)%f); uint a=hh(u+uvec3(uint(f)*7u)); return vec3(float(a&1023u),float((a>>10)&1023u),float((a>>20)&1023u))/1023.; }
float worley(vec3 p, int f){ vec3 q=p*float(f); ivec3 i=ivec3(floor(q)); vec3 fr=fract(q); float d=9.;
  for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec3 o=ivec3(x,y,z); vec3 r=vec3(o)+h3(i+o,f)-fr; d=min(d,dot(r,r)); }
  return 1.-clamp(sqrt(d),0.,1.); }
float vnoise(vec3 p, int f){ vec3 q=p*float(f); ivec3 i=ivec3(floor(q)); vec3 u=fract(q); u=u*u*u*(u*(u*6.-15.)+10.);
  float a=h3(i,f).x, b=h3(i+ivec3(1,0,0),f).x, c=h3(i+ivec3(0,1,0),f).x, d=h3(i+ivec3(1,1,0),f).x, e=h3(i+ivec3(0,0,1),f).x, g=h3(i+ivec3(1,0,1),f).x, k=h3(i+ivec3(0,1,1),f).x, l=h3(i+ivec3(1,1,1),f).x;
  return mix(mix(mix(a,b,u.x),mix(c,d,u.x),u.y),mix(mix(e,g,u.x),mix(k,l,u.x),u.y),u.z); }
void main(){ vec3 p=vec3(vUv,uZ);
  float vn=vnoise(p,4)*.5+vnoise(p,8)*.25+vnoise(p,16)*.125+vnoise(p,32)*.0625; vn/=.9375;
  float wf=worley(p,4)*.625+worley(p,8)*.25+worley(p,16)*.125;
  float pw=clamp((vn-(1.-wf))/(1.-(1.-wf)*.999)*.5+wf*.55,0.,1.);                 // Perlin-Worley: billowy round shapes
  float wd=worley(p,8)*.625+worley(p,16)*.25+worley(p,32)*.125;
  gl_FragColor=vec4(pw,wd,vn,1.); }`,B=`precision highp float; precision highp sampler3D; varying vec2 vUv;
uniform sampler3D uN; uniform vec3 uSunD, uSunC, uSkyC; uniform float uT, uCov, uNight;
const float R=6371e3, HB=1600., HT=3400., SIG=.045;
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
float rmp(float v,float a,float b,float c,float d){ return c+(v-a)/(b-a)*(d-c); }
vec2 shell(vec3 o, vec3 d, float r){ float b=dot(o,d), c=dot(o,o)-r*r, h=b*b-c; if(h<0.) return vec2(-1.); h=sqrt(h); return vec2(-b-h,-b+h); }
float dens(vec3 p, bool fine){
  float h=length(p)-R, hf=(h-HB)/(HT-HB); if(hf<0.||hf>1.) return 0.;
  vec2 wnd=uT*vec2(7.,2.5);                                                        // wind m/s
  vec3 q=vec3(p.x+wnd.x, h*1.6, p.z+wnd.y)/14000.;
  vec4 n=texture(uN,q); float cv=texture(uN,vec3(q.xz*.21,.37)).b;                  // regional coverage
  float cov=clamp(uCov+(cv-.5)*.55,0.,1.);
  float prof=ss(0.,.07,hf)*ss(1.,.45,hf)*(1.-.35*ss(.3,1.,hf));                   // flat bases, rounded tops
  float b=clamp(rmp(n.r*prof,1.-cov,1.,0.,1.),0.,1.); if(b<=0.||!fine) return b;
  float e=texture(uN,q*5.3+vec3(uT*.0006,0.,0.)).g;                                // erosion of the edges
  return clamp(rmp(b,(1.-e)*.42*(1.-.6*hf),1.,0.,1.),0.,1.); }
float hg(float m,float g){ float g2=g*g; return (1.-g2)/pow(1.+g2-2.*g*m,1.5); }
float h21(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
void main(){
  float az=(vUv.x-.5)*6.2831853, el=1.5707963*pow(vUv.y,1.6);
  vec3 d=vec3(cos(el)*cos(az), sin(el), cos(el)*sin(az)); vec3 o=vec3(0.,R+10.,0.);
  vec2 a=shell(o,d,R+HB), b=shell(o,d,R+HT); float t0=a.y, t1=min(b.y, t0+32000.);
  if(t0<0.||t1<=t0){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
  const int N=44; float ds=(t1-t0)/float(N), t=t0+ds*h21(gl_FragCoord.xy);
  vec3 sd=normalize(vec3(uSunD.x, max(uSunD.y,.035), uSunD.z));                     // twilight: light grazes from just above the horizon
  float mu=dot(d,sd), ph=mix(hg(mu,.6),hg(mu,-.25),.35)*.25;
  float T=1.; vec3 L=vec3(0.);
  for(int i=0;i<N;i++){
    vec3 p=o+d*t; float dd=dens(p,true);
    if(dd>.004){
      float st=dd*SIG, od=0., l=55.; vec3 q=p;
      for(int j=0;j<6;j++){ q+=sd*l; od+=dens(q,j<3)*SIG*l; l*=1.75; }
      float Tl=max(exp(-od), .65*exp(-.2*od));                                     // multiple-scattering approximation
      float pw=1.-exp(-2.*dd*SIG*90.);                                              // powder: dark rims facing the sun
      float hf=(length(p)-R-HB)/(HT-HB);
      vec3 S=(uSunC*Tl*(.45+.9*ph)*(.55+.45*pw) + uSkyC*(.5+.45*hf))*st;
      float Ts=exp(-st*ds); L+=T*(S-S*Ts)/st; T*=Ts; if(T<.012) break;
    }
    t+=ds;
  }
  float fade=exp(-t0/52000.); L*=fade; T=mix(1.,T,fade);                            // far clouds melt into the horizon haze
  gl_FragColor=vec4(L,T); }`;class D{constructor(e,o){this.R=e,this.sky=o;const r=o.sky.material.uniforms,a=this.nrt=new T(i,i,i,{format:C,type:w,depthBuffer:!1});Object.assign(a.texture,{wrapS:n,wrapT:n,wrapR:n,minFilter:l,magFilter:l,generateMipmaps:!1}),this.cam=new S(-1,1,1,-1,0,1),this.quad=new b(new z(2,2)),this.quad.frustumCulled=!1,this.scn=new R,this.scn.add(this.quad);const u=new h({glslVersion:p,vertexShader:m,fragmentShader:N.replace(/gl_FragColor/g,"oc").replace("void main(){","out vec4 oc; void main(){"),uniforms:{uZ:{value:0}},depthTest:!1,depthWrite:!1}),t=e,g=t.getRenderTarget();this.quad.material=u;for(let s=0;s<i;s++)u.uniforms.uZ.value=(s+.5)/i,t.setRenderTarget(a,s),t.render(this.scn,this.cam);u.dispose();const c=this.rt=new q(v,d,{type:F,depthBuffer:!1,generateMipmaps:!1,minFilter:l,magFilter:l,wrapS:n,wrapT:k}),x=t.getClearColor(new H),y=t.getClearAlpha();t.setRenderTarget(c),t.setClearColor(0,1),t.clear(),t.setClearColor(x,y),t.setRenderTarget(g),this.mm=new h({glslVersion:p,vertexShader:m,fragmentShader:B.replace(/gl_FragColor/g,"oc").replace("void main(){","out vec4 oc; void main(){"),depthTest:!1,depthWrite:!1,uniforms:{uN:{value:a.texture},uSunD:r.uSunD,uSunC:r.uSunC,uSkyC:r.uSkyC,uT:{value:0},uCov:{value:.58},uNight:{value:0}}}),this.k=0,this.t=0,r.uVolTex.value=c.texture,this.full()}full(){for(let e=0;e<v/f;e++)this.strip()}strip(){const e=this.R,o=e.getRenderTarget(),r=e.autoClear,a=this.rt;this.quad.material=this.mm,a.scissor.set(this.k*f,0,f,d),a.scissorTest=!0,e.autoClear=!1,e.setRenderTarget(a),e.render(this.scn,this.cam),a.scissorTest=!1,e.autoClear=r,e.setRenderTarget(o),this.k=(this.k+1)%(v/f)}update(e,o){this.t+=e,this.mm.uniforms.uT.value=this.t,o!==void 0&&(this.mm.uniforms.uCov.value=o),this.strip()}dispose(){this.sky.sky.material.uniforms.uVolTex.value=null,this.rt.dispose(),this.nrt.dispose(),this.mm.dispose(),this.quad.geometry.dispose()}}export{D as VolClouds};
