// Records one window on Windows, even while it is covered or off-screen, by copying it with PrintWindow.
// Build: C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe -nologo -O -r:System.Drawing.dll -out:wincap.exe wincap.cs
// Record: wincap.exe "<window title>" <fps> <stop-file> | ffmpeg -f rawvideo -pix_fmt bgra -s <w>x<h> -r <fps> -i - clip.mkv
// One frame: wincap.exe "<window title>" <fps> <stop-file> frame.png
// It prints the window size to stderr first. It stops when the stop file appears or the window closes.

using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

class WinCap
{
    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    static extern IntPtr FindWindow(string cls, string title);
    [DllImport("user32.dll")]
    static extern bool PrintWindow(IntPtr hwnd, IntPtr hdc, uint flags);
    [DllImport("user32.dll")]
    static extern bool GetClientRect(IntPtr hwnd, out RECT rect);
    [DllImport("user32.dll")]
    static extern bool GetWindowRect(IntPtr hwnd, out RECT rect);
    [DllImport("user32.dll")]
    static extern bool ClientToScreen(IntPtr hwnd, ref POINT pt);
    [DllImport("user32.dll")]
    static extern bool IsWindow(IntPtr hwnd);
    [DllImport("user32.dll")]
    static extern bool SetProcessDPIAware();

    [StructLayout(LayoutKind.Sequential)]
    struct RECT { public int Left, Top, Right, Bottom; }
    [StructLayout(LayoutKind.Sequential)]
    struct POINT { public int X, Y; }

    static int Main(string[] args)
    {
        SetProcessDPIAware();
        string title = args[0];
        int fps = int.Parse(args[1]);
        string stopFile = args[2];
        string pngOnce = args.Length > 3 ? args[3] : null;

        IntPtr hwnd = IntPtr.Zero;
        for (int i = 0; i < 100 && hwnd == IntPtr.Zero; i++) { hwnd = FindWindow(null, title); if (hwnd == IntPtr.Zero) Thread.Sleep(100); }
        if (hwnd == IntPtr.Zero) { Console.Error.WriteLine("window not found"); return 2; }

        RECT wr, cr; GetWindowRect(hwnd, out wr); GetClientRect(hwnd, out cr);
        POINT origin = new POINT(); ClientToScreen(hwnd, ref origin);
        int offX = origin.X - wr.Left, offY = origin.Y - wr.Top;
        int ww = wr.Right - wr.Left, wh = wr.Bottom - wr.Top;
        int w = (cr.Right - cr.Left) & ~1, h = (cr.Bottom - cr.Top) & ~1;
        Console.Error.WriteLine(string.Format("{0}x{1}", w, h));

        using (Bitmap full = new Bitmap(ww, wh, PixelFormat.Format32bppArgb))
        using (Bitmap frame = new Bitmap(w, h, PixelFormat.Format32bppArgb))
        {
            Func<bool> grab = () =>
            {
                using (Graphics g = Graphics.FromImage(full))
                {
                    IntPtr hdc = g.GetHdc();
                    bool ok = PrintWindow(hwnd, hdc, 2);
                    g.ReleaseHdc(hdc);
                    if (!ok) return false;
                }
                using (Graphics g2 = Graphics.FromImage(frame))
                    g2.DrawImage(full, new Rectangle(0, 0, w, h), new Rectangle(offX, offY, w, h), GraphicsUnit.Pixel);
                return true;
            };

            if (pngOnce != null) { grab(); frame.Save(pngOnce, ImageFormat.Png); return 0; }

            Stream stdout = Console.OpenStandardOutput();
            byte[] buf = new byte[w * h * 4];
            Stopwatch sw = Stopwatch.StartNew();
            long written = 0;
            while (!File.Exists(stopFile) && IsWindow(hwnd))
            {
                if (grab())
                {
                    BitmapData bd = frame.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
                    for (int y = 0; y < h; y++) Marshal.Copy(IntPtr.Add(bd.Scan0, y * bd.Stride), buf, y * w * 4, w * 4);
                    frame.UnlockBits(bd);
                }
                long due = sw.ElapsedMilliseconds * fps / 1000 + 1;
                while (written < due) { stdout.Write(buf, 0, buf.Length); written++; }
                long next = written * 1000 / fps;
                long wait = next - sw.ElapsedMilliseconds;
                if (wait > 0) Thread.Sleep((int)wait);
            }
            stdout.Flush();
        }
        return 0;
    }
}
