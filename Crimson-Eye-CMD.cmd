@echo off
setlocal
set "CRIMSON_EYE_SOURCE=%~f0"
set "CRIMSON_EYE_MODE=%~1"
set "CRIMSON_EYE_VALUE=%~2"
powershell.exe -NoLogo -NoProfile -Command "$t=[IO.File]::ReadAllText($env:CRIMSON_EYE_SOURCE);$m='#<CRIMSON_'+'PAYLOAD>';$s=$t.Substring($t.IndexOf($m)+$m.Length);& ([scriptblock]::Create($s)) -Mode $env:CRIMSON_EYE_MODE -Value $env:CRIMSON_EYE_VALUE"
exit /b %errorlevel%
#<CRIMSON_PAYLOAD>
param([string]$Mode='', [string]$Value='')
$ErrorActionPreference = 'Stop'
# This file compiles its embedded C# in memory. It installs nothing and changes no execution policy.
# Algorithm adapted from larp.archive's Crimson ASCII Eye, released under the following license:
# https://github.com/Deathmetal-1/crimson-ascii-eye
# Source commit: 6e510dea972f8f6d083e1481f924acd758e8d799
#
# MIT License
#
# Copyright (c) 2026 larp.archive
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.
$source = @'
using System;
using System.Text;
using System.IO;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Drawing;
using System.Drawing.Imaging;

public sealed class CrimsonAsciiEye
{
    const string ESC = "\x1b[";
    const string Ramp = " .,:;!/|\\~+-=?*#%@MW&8$";
    static readonly int[,] RGB = {
        {2,2,3},{20,4,8},{42,5,13},{70,9,23},{105,13,34},{150,22,46},
        {195,34,65},{235,64,91},{48,39,43},{85,72,77},{129,114,119},
        {171,157,160},{210,199,201},{239,231,231},{32,120,116},{83,208,194}
    };
    static readonly string[] Ansi = MakeAnsi();
    readonly int cols, rows, count;
    readonly double[] ax, ay, nx, ny, nz, grain, skinR, skinG, skinB;
    readonly float[] tex;
    readonly char[] glyphs;
    readonly byte[] colors;
    public double Yaw, Pitch, Pupil = 1;
    double vyaw, vpitch;
    const int TexSize = 384;
    static volatile bool running;
    [StructLayout(LayoutKind.Sequential)] struct POINT { public int X, Y; }
    [DllImport("user32.dll")] static extern bool GetCursorPos(out POINT p);
    [DllImport("user32.dll")] static extern int GetSystemMetrics(int index);
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
    [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int id);
    [DllImport("kernel32.dll")] static extern bool GetConsoleMode(IntPtr h, out uint mode);
    [DllImport("kernel32.dll")] static extern bool SetConsoleMode(IntPtr h, uint mode);

    static double Clip(double x, double a, double b) { return Math.Max(a, Math.Min(b, x)); }
    static double Smooth(double a, double b, double x) { double t=Clip((x-a)/(b-a),0,1); return t*t*(3-2*t); }
    static double Sq(double x) { return x*x; }
    static double PowSin(double x, double p) { return Math.Pow(Math.Abs(Math.Sin(x)),p); }
    static double Noise(double x, double y, double seed) {
        return .5+.5*(Math.Sin(x*2.3+y*3.1+seed)*.45 + Math.Cos(x*5.7-y*4.9+seed*1.6)*.30
            + Math.Sin(x*13.1+y*11.7-seed*2.1)*.15 + Math.Cos(x*27.3-y*23.9+seed*.7)*.10);
    }
    static double Hash(int x, int y) {
        unchecked { uint n=(uint)(x*374761393+y*668265263); n=(n^(n>>13))*1274126177; return (n^(n>>16))/4294967296.0; }
    }
    static string[] MakeAnsi() {
        string[] values=new string[RGB.GetLength(0)];
        for(int i=0;i<values.Length;i++) values[i]=ESC+"38;2;"+RGB[i,0]+";"+RGB[i,1]+";"+RGB[i,2]+"m";
        return values;
    }
    static bool HasKey() {
        try {return !Console.IsInputRedirected&&Console.KeyAvailable;}
        catch(InvalidOperationException) {return false;}
        catch(IOException) {return false;}
    }
    public CrimsonAsciiEye(int width, int height) {
        cols=width; rows=height; count=cols*rows;
        ax=new double[count]; ay=new double[count]; nx=new double[count]; ny=new double[count]; nz=new double[count];
        grain=new double[count]; skinR=new double[count]; skinG=new double[count]; skinB=new double[count];
        glyphs=new char[count]; colors=new byte[count]; tex=new float[TexSize*TexSize*3];
        BuildTexture();
        double aspect=cols*.5/rows;
        for(int y=0;y<rows;y++)for(int x=0;x<cols;x++) {
            int i=y*cols+x; ax[i]=(2.0*x/(cols-1)-1)*aspect; ay[i]=2.0*y/(rows-1)-1;
            nx[i]=ax[i]/1.18; ny[i]=ay[i]/1.18; nz[i]=Math.Sqrt(Math.Max(0,1-nx[i]*nx[i]-ny[i]*ny[i]));
            grain[i]=(Hash(x+666,y+49)-.5)*.12;
            int s=Sample(.5+ax[i]*.34,.5+ay[i]*.45);
            double lum=Clip(.35*tex[s]+.50*tex[s+1]+.35*Noise(ax[i]*7,ay[i]*8,2.4),0,1);
            // Clustered xerox grain is fixed in space; it is not fresh random noise each frame.
            if(lum>.62) {skinR[i]=.92;skinG[i]=.88;skinB[i]=.90;}
            else if(lum>.22) {skinR[i]=Clip(lum*1.15,.30,.85);skinG[i]=lum*.16;skinB[i]=lum*.18;}
            else {skinR[i]=.03;skinG[i]=.02;skinB[i]=.02;}
        }
    }
    void BuildTexture() {
        for(int y=0;y<TexSize;y++)for(int x=0;x<TexSize;x++) {
            double u=x/(double)(TexSize-1),v=y/(double)(TexSize-1),du=u-.5,dv=v-.5;
            double rad=Math.Sqrt(du*du+dv*dv),ang=Math.Atan2(dv,du);
            double n1=Noise(u*6.5,v*6.5,1.3),n2=Noise(u*14,v*14,3.7),n3=Noise(u*29,v*29,7.1);
            double fbm=.52*n1+.32*n2+.16*n3;
            double rays=.48*PowSin(ang*8+n1*1.4,3)+.36*Math.Pow(Math.Abs(Math.Cos(ang*15-rad*18)),4)
                +.28*PowSin(ang*27+Math.Sin(rad*22)*1.8,2);
            double patch=Clip(.28+.52*fbm+.42*rays-.38*Math.Exp(-Sq(rad-.17)/.008),0,1);
            double cheek=Math.Exp(-(Sq(u-.26)/.08+Sq(v-.78)/.06))*.42;
            double brow=Math.Exp(-(Sq(u-.72)/.10+Sq(v-.22)/.05))*.24;
            double skin=Clip(fbm*.88+cheek+brow-.16,0,1),iris=Smooth(.38,.30,rad);
            int i=(y*TexSize+x)*3;
            tex[i]=(float)((.42+.58*patch)*iris+Clip(skin*1.12,0,1)*(1-iris));
            tex[i+1]=(float)(Clip((patch-.24)*1.05,0,1)*iris+Clip((skin-.28)*1.25,0,1)*(1-iris));
            tex[i+2]=(float)(Clip((patch-.22)*1.08,0,1)*iris+Clip((skin-.26)*1.25,0,1)*(1-iris));
        }
    }
    int Sample(double u,double v) {
        int x=(int)Clip(u*(TexSize-1),0,TexSize-1),y=(int)Clip(v*(TexSize-1),0,TexSize-1);
        return (y*TexSize+x)*3;
    }
    public void Step(double dt,double mx,double my,double t,double pulse,double pupilOffset) {
        double desiredYaw=Clip(mx*.56+.014*Math.Sin(t*7.3)+.008*Math.Cos(t*17.1),-.62,.62);
        double desiredPitch=Clip(my*.44+.010*Math.Cos(t*6.1)+.006*Math.Sin(t*14.9),-.46,.46);
        vyaw+=((desiredYaw-Yaw)*78-vyaw*14.5)*dt; vpitch+=((desiredPitch-Pitch)*78-vpitch*14.5)*dt;
        Yaw+=vyaw*dt;Pitch+=vpitch*dt;
        double proximity=Clip(1-Math.Sqrt(mx*mx+my*my)/.85,0,1);
        double desiredPupil=Clip(1.12-.46*proximity-.25*pulse+pupilOffset,.40,1.48);
        Pupil+=(desiredPupil-Pupil)*Math.Min(1,dt*11);
    }
    static byte Quantize(double r,double g,double b) {
        double lum=Math.Max(r,Math.Max(g,b));
        if(lum<.10)return 0;
        if(g>r*1.25 && b>r*1.15)return (byte)(g>.5?15:14);
        if(g<r*.5 && b<r*.65) {
            if(r<.15)return 1;if(r<.24)return 2;if(r<.36)return 3;
            if(r<.50)return 4;if(r<.66)return 5;if(r<.83)return 6;return 7;
        }
        if(lum<.25)return 8;if(lum<.40)return 9;if(lum<.57)return 10;
        if(lum<.73)return 11;if(lum<.88)return 12;return 13;
    }
    public void Render(double time,double yaw,double pitch,double pupil,double lid,double threat,double glitch) {
        double cy=Math.Cos(-yaw),sy=Math.Sin(-yaw),cp=Math.Cos(pitch),sp=Math.Sin(pitch);
        for(int i=0;i<count;i++) {
            double x=ax[i],y=ay[i],x1=nx[i]*cy+nz[i]*sy,z1=-nx[i]*sy+nz[i]*cy;
            double y2=ny[i]*cp-z1*sp,z2=ny[i]*sp+z1*cp;
            double projection=.54/Math.Max(.35,z2+.50),du=x1*projection,dv=y2*projection;
            double rad=Math.Sqrt(du*du+dv*dv),ang=Math.Atan2(dv,du),pupilR=.135*pupil;
            double tx=x*.97+y*.20,ty=-x*.20+y*.97;
            double arch=Math.Pow(Clip(1-Sq(tx/1.46),0,1),.70);
            double upper=-lid*.92*arch+pitch*.32*.62,lower=lid*.80*arch+pitch*.32*.34;
            bool inside=ty>upper&&ty<lower&&Math.Abs(tx)<1.46&&nz[i]>0;
            double r=skinR[i],g=skinG[i],b=skinB[i];
            if(inside) {
                if(rad<pupilR) {r=g=b=.01;}
                else if(rad<.34) {
                    double warped=rad*(1+Smooth(.34,.06,rad)*(1/Math.Max(.48,pupil)-1)*.52);
                    int s=Sample(.5+Math.Cos(ang)*warped,.5+Math.Sin(ang)*warped);
                    double refLum=.30*tex[s]+.59*tex[s+1]+.11*tex[s+2];
                    double shards=.85*PowSin(ang*7+.35,10)+.70*Math.Pow(Math.Abs(Math.Cos(ang*13-.8)),14)
                        +.45*PowSin(ang*23+rad*18,6);
                    double fracture=Math.Exp(-Sq(rad-.285)/.0022)*(.45+.85*Noise(ang*4.5,rad*20,1.7));
                    double white=Clip((refLum>.42?.88:0)+shards*.72+fracture*.78,0,1);
                    double fibers=.42+.58*Math.Abs(Math.Sin(ang*28+Math.Sin(rad*25)*1.6));
                    double crim=Clip((.52+.55*tex[s]+.38*fibers)*(1+.45*threat),0,1);
                    r=Clip(Math.Max(crim*.95,white),0,1);g=Clip(white*.95+crim*.12,0,1);b=Clip(white*.96+crim*.14,0,1);
                    if(rad>=.308) {r*=.22;g*=.06;b*=.06;}
                } else {
                    double veins=PowSin(ang*14+Math.Sin(rad*22)*2.2,9)*Smooth(.34,.54,rad);
                    double splatter=Noise((.5+du)*22,(.5+dv)*22,3.1);
                    bool dots=splatter>.87||(Math.Abs(Math.Sin((.5+dv)*95+Math.Cos((.5+du)*12)))>.96&&splatter>.62);
                    double shade=Clip(.95-(rad-.34)*1.15-.18*(1-nz[i]),.22,1);
                    r=dots?.02:Clip(shade+veins*.4,0,1);g=dots?.02:Clip(shade*(1-veins*.88),0,1);
                    b=dots?.02:Clip(shade*(1-veins*.90),0,1);
                }
                double glint=Clip(Math.Exp(-(Sq(x+.18-yaw*.45)+Sq(y+.16-pitch*.45))/.0055)
                    +.85*Math.Exp(-(Sq(x-.24-yaw*.35)+Sq(y-.12-pitch*.35))/.0025),0,1);
                r=Clip(r+glint*.98,0,1);g=Clip(g+glint*.98,0,1);b=Clip(b+glint*.98,0,1);
                double shadow=Smooth(0,.14,ty-upper)*Smooth(0,.06,lower-ty);
                // Curved lid shadows and off-axis falloff make the surface visibly spherical.
                double round=.68+.32*nz[i];
                r*=(.28+.72*shadow)*round;g*=(.16+.84*shadow)*round;b*=(.16+.84*shadow)*round;
            }
            double lashU=Math.Sin(tx*24+Math.Sin(ty*15)*2.1)+.6*Math.Cos(tx*43-ty*10);
            double lashL=Math.Sin(tx*20-Math.Cos(ty*13)*1.8)+.55*Math.Cos(tx*39+ty*9);
            bool lash=(ty<=upper+.05&&ty>upper-.40&&Math.Abs(tx)<1.42&&lashU>.28+(upper-ty)*1.9)
                ||(ty>=lower-.04&&ty<lower+.32&&Math.Abs(tx)<1.40&&lashL>.38+(ty-lower)*2.2);
            bool rim=Math.Abs(tx)<1.46&&(Math.Abs(ty-upper)<.048||Math.Abs(ty-lower)<.036);
            if(lash||rim) {r=.02;g=.01;b=.01;}
            double density=Clip(Math.Max(r,Math.Max(g,b))+grain[i]*.6,0,1);
            glyphs[i]=density>.10?Ramp[(int)(density*(Ramp.Length-1))]:' ';
            colors[i]=Quantize(r,g,b);
        }
        if(glitch>.05) {
            int phase=(int)(time*48);
            for(int row=0;row<rows;row++) {
                if(Hash(row+phase,37)<.11+glitch*.10) {
                    int shift=(int)((Hash(row,phase)-.5)*24*glitch);
                    char[] ch=new char[cols];byte[] co=new byte[cols];
                    Array.Copy(glyphs,row*cols,ch,0,cols);Array.Copy(colors,row*cols,co,0,cols);
                    for(int col=0;col<cols;col++) {
                        int from=(col-shift+cols)%cols,dest=row*cols+col;
                        glyphs[dest]=ch[from];colors[dest]=co[from];
                        if(colors[dest]>7 && Hash(col+phase,row)>.56)colors[dest]=(byte)(Hash(col,row)>.5?15:6);
                    }
                }
            }
        }
    }
    string Frame(string status) {
        StringBuilder output=new StringBuilder(count*8);output.Append(ESC+"48;2;2;2;3m"+ESC+"H");int previous=-1;
        for(int row=0;row<rows;row++) {
            if(row>0)output.Append(ESC).Append(row+1).Append(";1H");
            for(int col=0;col<cols;col++) {
                int i=row*cols+col,p=colors[i];
                if(p!=previous) {output.Append(Ansi[p]);previous=p;}
                output.Append(glyphs[i]);
            }
            output.Append(ESC+"0K");
        }
        output.Append(ESC).Append(rows+1).Append(";1H").Append(ESC+"0m").Append(ESC+"48;2;2;2;3m"+ESC+"38;2;181;153;161m");
        output.Append(status.Length>cols?status.Substring(0,cols):status.PadRight(cols)).Append(ESC+"0m"+ESC+"48;2;2;2;3m");
        return output.ToString();
    }
    public static string SelfTest() {
        CrimsonAsciiEye eye=new CrimsonAsciiEye(168,56);
        eye.Render(1.25,0,0,1,.72,0,0);
        int visible=0,white=0,crimson=0;
        for(int i=0;i<eye.count;i++) {if(eye.glyphs[i]!=' ')visible++;if(eye.colors[i]>=10&&eye.colors[i]<=13)white++;if(eye.colors[i]>=2&&eye.colors[i]<=7)crimson++;}
        if(visible<100||white<30||crimson<30)throw new Exception("Expected visible white/crimson ASCII output.");
        char[] center=(char[])eye.glyphs.Clone();
        eye.Render(1.25,.4,-.25,.7,.72,0,0);int changed=0;
        for(int i=0;i<eye.count;i++)if(center[i]!=eye.glyphs[i])changed++;
        if(changed<80)throw new Exception("Sphere rotation did not alter the rendered image.");
        eye.Render(1.25,0,0,.65,.72,0,0);char[] contracted=(char[])eye.glyphs.Clone();
        eye.Render(1.25,0,0,1.3,.72,0,0);int pupilChange=0;
        for(int i=0;i<eye.count;i++)if(contracted[i]!=eye.glyphs[i])pupilChange++;
        if(pupilChange<40)throw new Exception("Pupil dilation did not alter the rendered image.");
        eye.Render(1.25,0,0,1,.025,0,0);int closedChange=0;
        for(int i=0;i<eye.count;i++)if(center[i]!=eye.glyphs[i])closedChange++;
        if(closedChange<100)throw new Exception("Lid closure did not alter the rendered image.");
        for(int i=0;i<120;i++)eye.Step(1.0/120,.8,-.6,1,0,0);
        if(double.IsNaN(eye.Yaw)||eye.Yaw<.3||eye.Pitch>-.15)throw new Exception("Spring gaze direction failed.");
        return "{\"ok\":true,\"columns\":168,\"rows\":56,\"visibleGlyphs\":"+visible+",\"whiteCells\":"+white+",\"crimsonCells\":"+crimson
            +",\"rotationChangedCells\":"+changed+",\"pupilChangedCells\":"+pupilChange+",\"blinkChangedCells\":"+closedChange+",\"networkRequests\":0,\"consoleMutated\":false}";
    }
    public static void ExportFrame(string path) {
        if(String.IsNullOrWhiteSpace(path))throw new ArgumentException("Use --render-frame C:\\path\\preview.png");
        CrimsonAsciiEye eye=new CrimsonAsciiEye(168,56);eye.Render(1.25,.16,-.08,1.10,.72,.10,0);
        using(Bitmap bmp=new Bitmap(1008,672))using(Graphics g=Graphics.FromImage(bmp))using(Font font=new Font("Consolas",10,FontStyle.Bold,GraphicsUnit.Pixel)) {
            g.Clear(Color.FromArgb(2,2,3));g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.SingleBitPerPixelGridFit;
            Brush[] brushes=new Brush[RGB.GetLength(0)];
            try {
                for(int p=0;p<brushes.Length;p++)brushes[p]=new SolidBrush(Color.FromArgb(RGB[p,0],RGB[p,1],RGB[p,2]));
                for(int y=0;y<eye.rows;y++)for(int x=0;x<eye.cols;x++) {
                    int i=y*eye.cols+x;if(eye.glyphs[i]!=' ')g.DrawString(eye.glyphs[i].ToString(),font,brushes[eye.colors[i]],x*6-1,y*12,StringFormat.GenericTypographic);
                }
                bmp.Save(Path.GetFullPath(path),ImageFormat.Png);
            } finally {foreach(Brush brush in brushes)if(brush!=null)brush.Dispose();}
        }
    }
    public static void Run(int frameLimit) {
        bool terminal=!Console.IsOutputRedirected;
        if(!terminal&&frameLimit<=0)throw new InvalidOperationException("Open this .cmd in CMD or Windows Terminal. For redirected checks use --frames 3.");
        IntPtr outputHandle=IntPtr.Zero,inputHandle=IntPtr.Zero;uint oldOut=0,oldIn=0;bool hasOut=false,hasIn=false;
        string oldTitle=null;bool oldCursor=true;bool cursorRead=false;bool alternate=false;
        running=true;
        ConsoleCancelEventHandler cancel=delegate(object sender,ConsoleCancelEventArgs e){e.Cancel=true;running=false;};
        Console.CancelKeyPress+=cancel;
        Stopwatch clock=Stopwatch.StartNew();double prev=clock.Elapsed.TotalSeconds,time=0,nextBlink=3.2,blinkStart=-10,pulse=0,glitchPulse=0,pupilOffset=0,mx=0,my=0;
        double currentLid=.72,currentThreat=0,currentGlitch=0;
        bool paused=false,demo=false,glitch=true,mouseWasDown=false;int frames=0,lastWidth=0,lastHeight=0;
        CrimsonAsciiEye eye=null;
        try {
            if(terminal) {
                outputHandle=GetStdHandle(-11);inputHandle=GetStdHandle(-10);
                hasOut=GetConsoleMode(outputHandle,out oldOut);hasIn=GetConsoleMode(inputHandle,out oldIn);
                if(!hasOut||!SetConsoleMode(outputHandle,oldOut|0x0004))throw new InvalidOperationException("This console does not support ANSI colors. Open with Windows Terminal or current Windows 10/11 CMD.");
                if(hasIn)SetConsoleMode(inputHandle,(oldIn|0x0080)&~0x0040u);
                try {oldTitle=Console.Title;Console.Title="Eye - Crimson | ASCII 3D";oldCursor=Console.CursorVisible;cursorRead=true;Console.CursorVisible=false;}catch{}
                Console.Write(ESC+"?1049h"+ESC+"48;2;2;2;3m"+ESC+"?25l"+ESC+"2J");alternate=true;
            }
            while(running&&(frameLimit<=0||frames<frameLimit)) {
                double wall=clock.Elapsed.TotalSeconds,dt=Math.Min(.05,Math.Max(.001,wall-prev));prev=wall;
                bool frozenDirty=false;
                while(HasKey()) {
                    ConsoleKeyInfo key=Console.ReadKey(true);
                    if(key.Key==ConsoleKey.Escape||key.Key==ConsoleKey.Q) {running=false;break;}
                    if(key.Key==ConsoleKey.P)paused=!paused;
                    if(key.Key==ConsoleKey.D)demo=!demo;
                    if(key.Key==ConsoleKey.G) {glitch=!glitch;glitchPulse=1;}
                    if(key.Key==ConsoleKey.Spacebar||key.Key==ConsoleKey.B) {blinkStart=time;pulse=1;}
                    if(key.KeyChar=='+'||key.KeyChar=='=') {
                        pupilOffset=Clip(pupilOffset+.08,-.35,.35);
                        if(paused&&eye!=null) {eye.Pupil=Clip(eye.Pupil+.08,.40,1.48);frozenDirty=true;}
                    }
                    if(key.KeyChar=='-'||key.KeyChar=='_') {
                        pupilOffset=Clip(pupilOffset-.08,-.35,.35);
                        if(paused&&eye!=null) {eye.Pupil=Clip(eye.Pupil-.08,.40,1.48);frozenDirty=true;}
                    }
                    if(key.Key==ConsoleKey.R) {
                        pupilOffset=0;demo=false;glitch=true;
                        if(paused&&eye!=null) {eye.Yaw=eye.Pitch=0;eye.Pupil=1;currentLid=.72;currentThreat=currentGlitch=0;frozenDirty=true;}
                    }
                }
                if(!running)break;
                int width=120,height=40;
                if(terminal) {try {width=Console.WindowWidth;height=Console.WindowHeight;}catch{}}
                int cols=Math.Max(2,Math.Min(200,width-1)),rows=Math.Max(2,Math.Min(74,height-2));
                if(eye==null||cols!=lastWidth||rows!=lastHeight) {
                    double savedYaw=eye==null?0:eye.Yaw,savedPitch=eye==null?0:eye.Pitch,savedPupil=eye==null?1:eye.Pupil;
                    eye=new CrimsonAsciiEye(cols,rows);eye.Yaw=savedYaw;eye.Pitch=savedPitch;eye.Pupil=savedPupil;
                    lastWidth=cols;lastHeight=rows;frozenDirty=true;if(terminal)Console.Write(ESC+"2J");prev=clock.Elapsed.TotalSeconds;
                }
                if(!paused) {
                    time+=dt;
                    POINT point;
                    if(demo) {mx=Math.Sin(time*.67)*.85;my=Math.Sin(time*.43+.6)*.70;}
                    else if(GetCursorPos(out point)) {
                        int ox=GetSystemMetrics(76),oy=GetSystemMetrics(77),sw=GetSystemMetrics(78),sh=GetSystemMetrics(79);
                        if(sw<=0||sh<=0) {ox=oy=0;sw=GetSystemMetrics(0);sh=GetSystemMetrics(1);}
                        mx=Clip(2.0*(point.X-ox)/Math.Max(1,sw)-1,-1,1);my=Clip(2.0*(point.Y-oy)/Math.Max(1,sh)-1,-1,1);
                    }
                    bool down=(GetAsyncKeyState(1)&0x8000)!=0;
                    if(down&&!mouseWasDown) {blinkStart=time;pulse=1;glitchPulse=1;}mouseWasDown=down;
                    if(time>nextBlink&&time-blinkStart>.3) {blinkStart=time;nextBlink=time+3.8+Hash((int)time,666)*3;}
                    pulse=Math.Max(0,pulse-dt*2.2);glitchPulse=Math.Max(0,glitchPulse-dt*3.5);
                    eye.Step(dt,mx,my,time,pulse,pupilOffset);
                    double age=time-blinkStart,blink=age>=0&&age<.26?Math.Sin(age/.26*Math.PI):0;
                    double proximity=Clip(1-Math.Sqrt(mx*mx+my*my)/.85,0,1);
                    double lid=Clip((.72-.14*pulse-.06*proximity)*(1-blink),.02,.88);
                    double burst=((time+1)%8.3)<.17?.45:0;
                    currentLid=lid;currentThreat=proximity*.85+pulse*.9;currentGlitch=glitch?Math.Max(glitchPulse,burst):0;
                    eye.Render(time,eye.Yaw,eye.Pitch,eye.Pupil,currentLid,currentThreat,currentGlitch);
                } else if(frozenDirty||frames==0)eye.Render(time,eye.Yaw,eye.Pitch,eye.Pupil,currentLid,currentThreat,currentGlitch);
                string status=cols<110
                    ? " Q/Esc:exit P:"+(paused?"resume":"pause")+" B:blink G:"+(glitch?"on":"off")+" D:"+(demo?"on":"off")+" +/-:pupil"
                    : " [Q/Esc] Exit  [P] "+(paused?"Resume":"Pause")+"  [B/Space] Blink  [G] Glitch "+(glitch?"ON":"OFF")+"  [D] Demo "+(demo?"ON":"OFF")+"  [+/-] Pupil  [Mouse] Look";
                Console.Write(eye.Frame(status));frames++;
                int wait=33-(int)((clock.Elapsed.TotalSeconds-wall)*1000);if(wait>0)Thread.Sleep(wait);
            }
        } finally {
            Console.CancelKeyPress-=cancel;
            if(terminal) {
                try {Console.Write(ESC+"0m"+ESC+"?25h"+(alternate?ESC+"?1049l":""));}catch{}
                if(hasOut)SetConsoleMode(outputHandle,oldOut);if(hasIn)SetConsoleMode(inputHandle,oldIn);
                try {if(cursorRead)Console.CursorVisible=oldCursor;if(oldTitle!=null)Console.Title=oldTitle;}catch{}
            }
        }
    }
}
'@
try {
    Add-Type -TypeDefinition $source -Language CSharp -ReferencedAssemblies System.Drawing
    switch ($Mode.ToLowerInvariant()) {
        '--self-test' { [CrimsonAsciiEye]::SelfTest(); exit 0 }
        '-selftest' { [CrimsonAsciiEye]::SelfTest(); exit 0 }
        '--render-frame' { [CrimsonAsciiEye]::ExportFrame($Value); Write-Output "Saved: $Value"; exit 0 }
        '--frames' {
            $frameLimit = 0
            if (-not [int]::TryParse($Value, [ref]$frameLimit) -or $frameLimit -lt 1 -or $frameLimit -gt 600) { throw 'Use --frames N, where N is 1 to 600.' }
            [CrimsonAsciiEye]::Run($frameLimit); exit 0
        }
        '' { [CrimsonAsciiEye]::Run(0); exit 0 }
        default { throw 'Options: --self-test | --frames 3 | --render-frame preview.png' }
    }
} catch {
    [Console]::Error.WriteLine('Crimson Eye: ' + $_.Exception.Message)
    exit 1
}
