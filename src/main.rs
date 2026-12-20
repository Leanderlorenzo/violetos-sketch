mod ui;
use ui::*;
const COLORS: [u32; 14] = [
    0xff222121, 0xffffffff, 0xff533831, 0xffffcc00, 0xffff6800, 0xff14785e, 0xff316bb3, 0xff913558,
    0xffee8097, 0xffed3434, 0xffbedca0, 0xff50b6e1, 0xff8663b6, 0xff807c78,
];
const SIZES: [i32; 5] = [3, 7, 14, 26, 49];
#[derive(Default)]
struct Stroke {
    color: usize,
    width: usize,
    points: Vec<(i32, i32)>,
}
impl Stroke {
    fn paint(&self, c: &mut Canvas, ox: i32, oy: i32, div: i32) {
        let w = (SIZES[self.width] / div).max(1);
        let col = COLORS[self.color];
        let mut last = None;
        for &(px, py) in &self.points {
            let (x, y) = (ox + px / div, oy + (py - 226) / div);
            if let Some((u, v)) = last {
                line(c, x, y, u, v, w, col)
            } else {
                dot(c, x, y, (w / 2).max(1), col)
            }
            last = Some((x, y));
        }
    }
}
// Each point uses three bytes. The high bits identify the start of a stroke.
fn encode(strokes: &[Stroke]) -> Vec<u8> {
    let mut bytes = Vec::new();
    for s in strokes {
        for (i, &(x, y)) in s.points.iter().enumerate() {
            if i == 0 {
                bytes.extend_from_slice(&[255, (s.color * 8 + s.width) as u8])
            }
            bytes.extend_from_slice(&[(x >> 8) as u8 | ((y >> 8) as u8) << 2, x as u8, y as u8]);
        }
    }
    bytes
}
fn decode(data: &[u8]) -> Vec<Stroke> {
    let mut a = Vec::<Stroke>::new();
    let mut b = data;
    while b.len() >= 2 {
        if b[0] == 255 {
            let tag = b[1] as usize;
            if tag / 8 >= 14 || tag % 8 >= 5 {
                break;
            }
            a.push(Stroke {
                color: tag / 8,
                width: tag % 8,
                points: vec![],
            });
            b = &b[2..]
        } else if b.len() >= 3 {
            if let Some(s) = a.last_mut() {
                s.points.push((
                    ((b[0] & 3) as i32) * 256 + b[1] as i32,
                    (b[0] >> 2) as i32 * 256 + b[2] as i32,
                ))
            }
            b = &b[3..]
        } else {
            break;
        }
    }
    a
}
#[derive(Default)]
struct Book {
    page: usize,
    strokes: Vec<Stroke>,
    redo: Vec<Stroke>,
    pen: usize,
    width: usize,
    more: bool,
    eraser: bool,
    drawing: bool,
    gallery: bool,
    msg: String,
}
impl Book {
    fn open(&mut self, i: usize) {
        self.page = i;
        self.strokes = decode(&load(&format!(".{i}")));
        self.redo.clear();
        self.gallery = false;
        self.msg.clear()
    }
    fn persist(&mut self) -> bool {
        let data = encode(&self.strokes);
        let ok = save(&format!(".{}", self.page), &data);
        self.msg = if ok { "Saved" } else { "Page full" }.into();
        ok
    }
    fn add(&mut self, x: i32, y: i32) {
        let p = self.strokes.last_mut().unwrap();
        if let Some(&(u, v)) = p.points.last() {
            if (x - u).pow(2) + (y - v).pow(2) < 25 {
                return;
            }
        }
        if p.points.len() >= 2 {
            let (a, b) = p.points[p.points.len() - 2];
            let (u, v) = p.points[p.points.len() - 1];
            if ((x - a) * (v - b) - (y - b) * (u - a)).abs() * 2 < (x - a).abs() + (y - b).abs()
                && (x - u) * (u - a) + (y - v) * (v - b) > 0
            {
                p.points.pop();
            }
        }
        p.points.push((x, y))
    }
}
impl App for Book {
    fn blur(&mut self) {
        self.drawing = false;
        self.persist();
    }
    fn input(&mut self, k: u16, x: i32, y: i32) {
        if k == UP {
            self.drawing = false;
            return;
        }
        if k == MOVE && self.drawing {
            self.add(x.clamp(0, 719), y.clamp(238, 1180));
            return;
        }
        if k != DOWN {
            return;
        }
        if self.gallery {
            if hit(x, y, 24, 240, 672, 1160) {
                self.open(((y - 240) / 580 * 2 + (x - 24) / 336) as usize)
            }
            return;
        }
        self.msg.clear();
        if y < 225 {
            if x < 210 {
                if self.persist() {
                    self.gallery = true
                }
            } else if x > 515 {
                self.persist();
            } else {
                self.more = !self.more
            }
        } else if y < 1210 {
            self.drawing = true;
            self.redo.clear();
            self.strokes.push(Stroke {
                color: if self.eraser { 1 } else { self.pen },
                width: if self.eraser { 4 } else { self.width },
                points: vec![],
            });
            self.add(x.clamp(0, 719), y.clamp(238, 1180));
        } else if y < 1337 {
            self.eraser = false;
            self.pen = (x.clamp(0, 719) * 7 / 720) as usize + 7 * self.more as usize;
        } else if y < 1490 {
            match x / 144 {
                0 => {
                    if let Some(s) = self.strokes.pop() {
                        self.redo.push(s)
                    }
                }
                1 => {
                    if let Some(s) = self.redo.pop() {
                        self.strokes.push(s)
                    }
                }
                2 => self.eraser = !self.eraser,
                3 => {
                    self.eraser = false;
                    self.width = (self.width + 1) % 5
                }
                _ => {
                    while let Some(s) = self.strokes.pop() {
                        self.redo.push(s)
                    }
                }
            }
        }
    }
    fn draw(&self, c: &mut Canvas, f: &Fonts) {
        rect(c, 0, 0, 720, 1600, 0xffffffff);
        if self.gallery {
            center(c, f, "Sketchbook", 360, 175, 56, INK);
            for i in 0..4 {
                let (x, y) = (24 + i % 2 * 336, 240 + i / 2 * 580);
                rr(c, x, y, 326, 562, 24, PAPER);
                rect(c, x + 12, y + 12, 302, 482, 0xffffffff);
                let data = load(&format!(".{i}"));
                for s in decode(&data) {
                    s.paint(c, x + 43, y + 82, 3)
                }
                let title = if data.is_empty() {
                    "+ New sketch".to_string()
                } else {
                    format!("Sketch {}", i + 1)
                };
                center(c, f, &title, x + 163, y + 540, 30, INK)
            }
            return;
        }
        key(c, f, "Gallery", 24, 110, 158, 86, PAPER, INK);
        center(
            c,
            f,
            if self.more { "Basics" } else { "More inks" },
            350,
            166,
            30,
            INK,
        );
        key(
            c,
            f,
            if self.msg.is_empty() {
                "Save"
            } else {
                &self.msg
            },
            516,
            110,
            180,
            86,
            INK,
            WHITE,
        );
        for s in &self.strokes {
            s.paint(c, 0, 226, 1)
        }
        rr(c, 4, 1210, 712, 360, 58, 0xff101011);
        for i in 0..7 {
            let x = 51 + i * 103;
            let n = i as usize + 7 * self.more as usize;
            if self.pen == n && !self.eraser {
                dot(c, x, 1276, 48, WHITE);
                dot(c, x, 1276, 43, INK)
            }
            dot(c, x, 1276, 38, COLORS[n])
        }
        for (i, t) in ["Undo", "Redo", "Eraser", "Size", "Clear"]
            .iter()
            .enumerate()
        {
            let x = i as i32 * 144 + 10;
            let active = self.eraser && i == 2;
            key(
                c,
                f,
                t,
                x,
                1360,
                124,
                90,
                if active { WHITE } else { 0xff353536 },
                if active { INK } else { WHITE },
            );
        }
        dot(c, 504, 1490, SIZES[self.width] / 2 + 2, WHITE);
        center(
            c,
            f,
            &format!("{} / 4", self.page + 1),
            76,
            1516,
            22,
            0xffaaaaaa,
        );
    }
}
fn main() -> std::io::Result<()> {
    let mut b = Book {
        width: 1,
        ..Default::default()
    };
    b.open(0);
    run(b)
}
#[test]
fn strokes() {
    let mut b = Book::default();
    b.input(DOWN, 661, 1266);
    b.input(DOWN, 76, 400);
    for i in 1..510 {
        b.input(MOVE, 76 + i, 670 + (200. * (i as f32 / 57.).cos()) as i32)
    }
    b.input(UP, 0, 0);
    let bytes = encode(&b.strokes);
    b.input(DOWN, 34, 1380);
    assert!(b.strokes.is_empty());
    b.input(DOWN, 175, 1380);
    assert!(b.persist());
    b.open(0);
    assert_eq!(encode(&b.strokes), bytes);
    preview(&b, "ink");
}
