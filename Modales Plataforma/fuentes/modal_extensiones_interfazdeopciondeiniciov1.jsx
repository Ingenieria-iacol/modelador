        const { useState, useEffect, useRef, useMemo } = React;

        // --- ALMACENAMIENTO (tolerante a navegadores que lo bloquean) ---
        const store = {
            get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
            set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
        };

        // --- ICONOS SVG (sin librerías externas) ---
        const Svg = ({ size = 20, children }) => (
            <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
        );
        const IconClock = ({ size }) => <Svg size={size}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></Svg>;
        const IconCalc = ({ size }) => <Svg size={size}><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8.01" y2="10"/><line x1="12" y1="10" x2="12.01" y2="10"/><line x1="16" y1="10" x2="16.01" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="16" y1="14" x2="16.01" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></Svg>;
        const IconGraph = ({ size }) => <Svg size={size}><path d="M3 3v18h18"/><path d="M7 15c2-8 4-8 6-2s4 4 6-5"/></Svg>;
        const IconNote = ({ size }) => <Svg size={size}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></Svg>;
        const IconCheck = ({ size = 16 }) => <Svg size={size}><polyline points="20 6 9 17 4 12"/></Svg>;
        const IconTrash = ({ size = 16 }) => <Svg size={size}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></Svg>;
        const IconPlus = ({ size = 18 }) => <Svg size={size}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Svg>;
        const IconSound = ({ size = 18, off }) => <Svg size={size}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>{off ? <><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></> : <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>}</Svg>;

        // --- SONIDOS ---
        let soundOn = store.get('ENTALPIA_sound', '1') !== '0';
        const playSound = (type) => {
            if (!soundOn) return;
            const sounds = {
                click: "https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3",
                success: "https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3", 
                delete: "https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3"
            };
            const audio = new Audio(sounds[type]);
            audio.volume = 0.3;
            audio.play().catch(e => console.log("Audio play prevented")); 
        };

        // <<PARSER
        // --- MOTOR DE EXPRESIONES MATEMÁTICAS (sin eval) ---
        const FN_NAMES = new Set(['asin', 'acos', 'atan', 'sqrt', 'sin', 'cos', 'tan', 'abs', 'exp', 'ln', 'log']);
        const NAMES = ['asin', 'acos', 'atan', 'sqrt', 'sin', 'cos', 'tan', 'abs', 'exp', 'ln', 'log', 'pi', 'ans', 'x', 'e'];

        function tokenize(src) {
            const s = src.replace(/\s+/g, '').replace(/,/g, '.');
            const out = [];
            let i = 0;
            while (i < s.length) {
                const c = s[i];
                if (/[0-9.]/.test(c)) {
                    let j = i, dot = false;
                    while (j < s.length && /[0-9.]/.test(s[j])) {
                        if (s[j] === '.') { if (dot) throw new Error('Número no válido'); dot = true; }
                        j++;
                    }
                    const txt = s.slice(i, j);
                    if (txt === '.') throw new Error('Número no válido');
                    out.push({ t: 'num', v: parseFloat(txt) });
                    i = j; continue;
                }
                if ('+-*/^()'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
                if (c === '×') { out.push({ t: 'op', v: '*' }); i++; continue; }
                if (c === '÷') { out.push({ t: 'op', v: '/' }); i++; continue; }
                if (c === '−') { out.push({ t: 'op', v: '-' }); i++; continue; }
                if (c === 'π') { out.push({ t: 'sym', v: 'pi' }); i++; continue; }
                if (c === '√') { out.push({ t: 'fn', v: 'sqrt' }); i++; continue; }
                if (/[a-zA-Z]/.test(c)) {
                    const rest = s.slice(i).toLowerCase();
                    const name = NAMES.find(n => rest.startsWith(n));
                    if (!name) throw new Error('Símbolo no reconocido');
                    out.push(FN_NAMES.has(name) ? { t: 'fn', v: name } : { t: 'sym', v: name });
                    i += name.length; continue;
                }
                throw new Error('Símbolo no reconocido: ' + c);
            }
            return out;
        }

        function parse(tokens) {
            let p = 0;
            const peek = () => tokens[p];
            const next = () => tokens[p++];
            const isOp = (t, v) => t && t.t === 'op' && t.v === v;
            const startsFactor = (t) => t && (t.t === 'num' || t.t === 'fn' || t.t === 'sym' || isOp(t, '('));

            function expr() {
                let n = term();
                while (isOp(peek(), '+') || isOp(peek(), '-')) {
                    const op = next().v;
                    n = { k: 'bin', op, a: n, b: term() };
                }
                return n;
            }
            function term() {
                let n = unary();
                for (;;) {
                    const t = peek();
                    if (isOp(t, '*') || isOp(t, '/')) { next(); n = { k: 'bin', op: t.v, a: n, b: unary() }; }
                    else if (startsFactor(t)) { n = { k: 'bin', op: '*', a: n, b: power() }; } // multiplicación implícita: 2x, 3(x+1)
                    else break;
                }
                return n;
            }
            function unary() {
                const t = peek();
                if (isOp(t, '-') || isOp(t, '+')) { next(); const a = unary(); return t.v === '-' ? { k: 'neg', a } : a; }
                return power();
            }
            function power() {
                const b = atom();
                if (isOp(peek(), '^')) { next(); return { k: 'bin', op: '^', a: b, b: unary() }; }
                return b;
            }
            function atom() {
                const t = next();
                if (!t) throw new Error('Expresión incompleta');
                if (t.t === 'num') return { k: 'num', v: t.v };
                if (t.t === 'sym') return { k: 'sym', v: t.v };
                if (t.t === 'fn') {
                    if (isOp(peek(), '(')) {
                        next();
                        const a = expr();
                        if (peek()) { if (!isOp(next(), ')')) throw new Error('Falta cerrar el paréntesis'); }
                        return { k: 'fn', f: t.v, a };
                    }
                    return { k: 'fn', f: t.v, a: power() };
                }
                if (isOp(t, '(')) {
                    const a = expr();
                    if (peek()) { if (!isOp(next(), ')')) throw new Error('Falta cerrar el paréntesis'); }
                    return a;
                }
                throw new Error('Expresión no válida');
            }

            if (!tokens.length) throw new Error('Expresión vacía');
            const ast = expr();
            if (p < tokens.length) throw new Error('Expresión no válida');
            return ast;
        }

        function evalAst(n, env) {
            switch (n.k) {
                case 'num': return n.v;
                case 'sym':
                    if (n.v === 'pi') return Math.PI;
                    if (n.v === 'e') return Math.E;
                    if (n.v === 'ans') return env.ans || 0;
                    if (n.v === 'x') { if (env.x === undefined) throw new Error('La variable x no está definida aquí'); return env.x; }
                    throw new Error('Símbolo no reconocido');
                case 'neg': return -evalAst(n.a, env);
                case 'bin': {
                    const a = evalAst(n.a, env), b = evalAst(n.b, env);
                    switch (n.op) {
                        case '+': return a + b;
                        case '-': return a - b;
                        case '*': return a * b;
                        case '/': return a / b;
                        case '^': return Math.pow(a, b);
                    }
                    throw new Error('Operador no válido');
                }
                case 'fn': {
                    const v = evalAst(n.a, env);
                    const toRad = (z) => env.deg ? z * Math.PI / 180 : z;
                    const fromRad = (z) => env.deg ? z * 180 / Math.PI : z;
                    switch (n.f) {
                        case 'sin': return Math.sin(toRad(v));
                        case 'cos': return Math.cos(toRad(v));
                        case 'tan': return Math.tan(toRad(v));
                        case 'asin': return fromRad(Math.asin(v));
                        case 'acos': return fromRad(Math.acos(v));
                        case 'atan': return fromRad(Math.atan(v));
                        case 'ln': return Math.log(v);
                        case 'log': return Math.log10(v);
                        case 'sqrt': return Math.sqrt(v);
                        case 'abs': return Math.abs(v);
                        case 'exp': return Math.exp(v);
                    }
                    throw new Error('Función no válida');
                }
            }
            throw new Error('Expresión no válida');
        }

        function formatNum(v) {
            if (!isFinite(v)) return 'Indefinido';
            if (Math.abs(v) < 1e-12) return '0';
            return String(parseFloat(v.toPrecision(12))).replace('.', ',');
        }
        // PARSER>>

        function calcEval(src, deg, ans) {
            const v = evalAst(parse(tokenize(src)), { deg, ans });
            if (typeof v !== 'number' || Number.isNaN(v)) throw new Error('Operación no válida');
            return v;
        }

        // --- COMPONENTES ---

        const Card = ({ children, className = "" }) => (
            <div className={`panel relative rounded-xl overflow-hidden p-6 ${className}`}>
                <div className="metal-edge absolute top-0 left-0 right-0 opacity-70"></div>
                {children}
            </div>
        );

        const WidgetTitle = ({ icon, children, hint }) => (
            <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2 text-steel-300">
                    <span className="text-steel-400">{icon}</span>
                    <h3 className="font-bold text-white">{children}</h3>
                </div>
                {hint && <span className="text-xs text-steel-400">{hint}</span>}
            </div>
        );

        // 1. CALCULADORA CIENTÍFICA
        const CalculatorWidget = () => {
            const [expr, setExpr] = useState("");
            const [deg, setDeg] = useState(true);
            const [ans, setAns] = useState(0);

            const preview = useMemo(() => {
                if (!expr.trim()) return { text: "0", error: false };
                try { return { text: formatNum(calcEval(expr, deg, ans)), error: false }; }
                catch (e) { return { text: e.message, error: true }; }
            }, [expr, deg, ans]);

            const press = (val) => {
                playSound('click');
                if (val === 'C') return setExpr("");
                if (val === '⌫') return setExpr(expr.replace(/(asin\(|acos\(|atan\(|sqrt\(|sin\(|cos\(|tan\(|log\(|ln\(|√\(|Ans|.)$/u, ''));
                if (val === 'MODE') return setDeg(!deg);
                if (val === '=') {
                    if (!expr.trim()) return;
                    try {
                        const v = calcEval(expr, deg, ans);
                        if (!isFinite(v)) return;
                        setAns(v);
                        setExpr(formatNum(v));
                    } catch (e) { /* el mensaje ya se muestra en la vista previa */ }
                    return;
                }
                const map = { 'x²': '^2', 'Ans': 'ans' };
                setExpr(expr + (map[val] || val));
            };

            const rows = [
                ['sin(', 'cos(', 'tan(', 'MODE'],
                ['ln(', 'log(', '√(', '^'],
                ['(', ')', 'π', '⌫'],
                ['7', '8', '9', '÷'],
                ['4', '5', '6', '×'],
                ['1', '2', '3', '−'],
                ['0', '.', 'Ans', '+'],
                ['C', 'x²', 'e', '=']
            ];
            const kind = (b) => b === '=' ? 'metal-fill' : ['sin(', 'cos(', 'tan(', 'ln(', 'log(', '√(', '^', '(', ')', 'π', 'x²', 'e', 'Ans', 'MODE'].includes(b) ? 'key key-fn' : ['÷', '×', '−', '+'].includes(b) ? 'key key-op' : 'key';

            return (
                <Card className="lg:col-span-1">
                    <WidgetTitle icon={<IconCalc />} hint="Calculadora científica">Calculadora</WidgetTitle>
                    <label htmlFor="calcInput" className="sr-only">Expresión</label>
                    <input
                        id="calcInput"
                        value={expr}
                        onChange={(e) => setExpr(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') press('='); }}
                        placeholder="Escribe o usa las teclas"
                        autoComplete="off" spellCheck="false"
                        className="field readout w-full rounded-lg px-3 py-2 text-right text-xl font-mono"
                    />
                    <div className={`readout text-right text-sm mt-2 mb-3 h-5 truncate ${preview.error ? 'text-ember' : 'text-steel-300'}`} aria-live="polite">
                        {expr.trim() ? (preview.error ? preview.text : '= ' + preview.text) : ''}
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                        {rows.flat().map((btn) => (
                            <button key={btn} onClick={() => press(btn)}
                                aria-label={btn === 'MODE' ? (deg ? 'Modo grados activo; cambiar a radianes' : 'Modo radianes activo; cambiar a grados') : btn === '⌫' ? 'Borrar' : btn}
                                className={`${kind(btn)} eng-focus h-10 rounded-lg text-sm font-semibold`}>
                                {btn === 'MODE' ? (deg ? 'DEG' : 'RAD') : btn}
                            </button>
                        ))}
                    </div>
                </Card>
            );
        };

        // 2. GRAFICADORA
        const compileFn = (src) => {
            if (!src.trim()) return null;
            try {
                const ast = parse(tokenize(src));
                evalAst(ast, { x: 0, deg: false, ans: 0 }); // valida variables y símbolos
                return { fn: (x) => { try { return evalAst(ast, { x, deg: false, ans: 0 }); } catch (e) { return NaN; } } };
            } catch (e) {
                return { error: e.message };
            }
        };
        const niceStep = (range) => {
            const raw = range / 8;
            const p = Math.pow(10, Math.floor(Math.log10(raw)));
            const m = raw / p;
            return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
        };
        const tidy = (v) => String(parseFloat(v.toPrecision(6)));

        const GraphWidget = () => {
            const canvasRef = useRef(null);
            const [fx, setFx] = useState('sin(x)');
            const [gx, setGx] = useState('x^2/10');
            const [xmin, setXmin] = useState('-10');
            const [xmax, setXmax] = useState('10');
            const [hover, setHover] = useState(null);
            const [tick, setTick] = useState(0);

            const compiled = useMemo(() => ({ f: compileFn(fx), g: compileFn(gx) }), [fx, gx]);
            const range = useMemo(() => {
                const a = parseFloat(xmin.replace(',', '.')), b = parseFloat(xmax.replace(',', '.'));
                return (isFinite(a) && isFinite(b) && a < b) ? [a, b] : null;
            }, [xmin, xmax]);

            const yr = useMemo(() => {
                if (!range) return [-1, 1];
                const vals = [];
                [compiled.f, compiled.g].forEach(c => {
                    if (c && c.fn) for (let i = 0; i <= 400; i++) {
                        const y = c.fn(range[0] + (range[1] - range[0]) * i / 400);
                        if (isFinite(y) && Math.abs(y) < 1e9) vals.push(y);
                    }
                });
                if (!vals.length) return [-1, 1];
                vals.sort((a, b) => a - b);
                const lo = vals[Math.floor(vals.length * 0.02)], hi = vals[Math.ceil(vals.length * 0.98) - 1];
                if (hi - lo < 1e-9) return [lo - 1, hi + 1];
                const pad = (hi - lo) * 0.15;
                return [lo - pad, hi + pad];
            }, [compiled, range]);

            useEffect(() => {
                const onResize = () => setTick(t => t + 1);
                window.addEventListener('resize', onResize);
                return () => window.removeEventListener('resize', onResize);
            }, []);

            useEffect(() => {
                const canvas = canvasRef.current;
                if (!canvas) return;
                const rect = canvas.getBoundingClientRect();
                const dpr = window.devicePixelRatio || 1;
                const w = rect.width, h = rect.height;
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
                const ctx = canvas.getContext('2d');
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, w, h);
                ctx.fillStyle = '#0c1119';
                ctx.fillRect(0, 0, w, h);
                if (!range) return;

                const [a, b] = range, [y0, y1] = yr;
                const X = (x) => (x - a) / (b - a) * w;
                const Y = (y) => h - (y - y0) / (y1 - y0) * h;

                ctx.font = '11px Segoe UI, sans-serif';
                const sx = niceStep(b - a), sy = niceStep(y1 - y0);
                ctx.lineWidth = 1;
                for (let x = Math.ceil(a / sx) * sx; x <= b; x += sx) {
                    ctx.strokeStyle = '#1a2535'; ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), h); ctx.stroke();
                }
                for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) {
                    ctx.strokeStyle = '#1a2535'; ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(w, Y(y)); ctx.stroke();
                }
                // Ejes
                const axisX = (y0 <= 0 && y1 >= 0) ? Y(0) : (y0 > 0 ? h - 1 : 1);
                const axisY = (a <= 0 && b >= 0) ? X(0) : (a > 0 ? 1 : w - 1);
                ctx.strokeStyle = '#4f78a8'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.moveTo(0, axisX); ctx.lineTo(w, axisX); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(axisY, 0); ctx.lineTo(axisY, h); ctx.stroke();
                // Etiquetas
                ctx.fillStyle = '#7f9bbb';
                for (let x = Math.ceil(a / sx) * sx; x <= b; x += sx) {
                    if (Math.abs(x) < sx / 100) continue;
                    ctx.textAlign = 'center';
                    ctx.fillText(tidy(x), X(x), Math.min(h - 4, Math.max(12, axisX + 14)));
                }
                for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) {
                    if (Math.abs(y) < sy / 100) continue;
                    ctx.textAlign = 'left';
                    ctx.fillText(tidy(y), Math.min(w - 36, Math.max(4, axisY + 5)), Y(y) - 3);
                }

                // Curvas
                ctx.save();
                ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
                const plot = (c, color) => {
                    if (!c || !c.fn) return;
                    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.beginPath();
                    let pen = false, prev = null;
                    const N = Math.max(300, Math.floor(w));
                    for (let i = 0; i <= N; i++) {
                        const x = a + (b - a) * i / N, y = c.fn(x);
                        if (!isFinite(y)) { pen = false; prev = null; continue; }
                        const px = X(x), py = Y(y);
                        if (!pen || (prev !== null && Math.abs(py - prev) > h)) { ctx.moveTo(px, py); pen = true; } else { ctx.lineTo(px, py); }
                        prev = py;
                    }
                    ctx.stroke();
                };
                plot(compiled.f, '#a9c8ec');
                plot(compiled.g, '#ffb020');
                ctx.restore();

                // Cursor
                if (hover) {
                    ctx.strokeStyle = 'rgba(211,224,239,.35)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(X(hover.x), 0); ctx.lineTo(X(hover.x), h); ctx.stroke(); ctx.setLineDash([]);
                    [[hover.f, '#a9c8ec'], [hover.g, '#ffb020']].forEach(([v, col]) => {
                        if (v !== null && isFinite(v) && Y(v) >= 0 && Y(v) <= h) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(hover.x), Y(v), 4.5, 0, Math.PI * 2); ctx.fill(); }
                    });
                }
            }, [compiled, range, yr, tick, hover]);

            const onMove = (e) => {
                if (!range) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = range[0] + ((e.clientX - rect.left) / rect.width) * (range[1] - range[0]);
                setHover({
                    x,
                    f: compiled.f && compiled.f.fn ? compiled.f.fn(x) : null,
                    g: compiled.g && compiled.g.fn ? compiled.g.fn(x) : null
                });
            };

            const zoom = (factor) => {
                if (!range) return;
                const c = (range[0] + range[1]) / 2, half = (range[1] - range[0]) / 2 * factor;
                setXmin(tidy(c - half)); setXmax(tidy(c + half));
            };

            const errMsg = (c) => c && c.error ? c.error : null;
            const readout = (v) => (v === null || v === undefined) ? '—' : formatNum(v);

            return (
                <Card className="lg:col-span-2">
                    <WidgetTitle icon={<IconGraph />} hint="Graficadora de funciones">Graficadora</WidgetTitle>
                    <div className="grid sm:grid-cols-2 gap-3 mb-3">
                        <div>
                            <label htmlFor="fx" className="flex items-center gap-2 text-xs text-steel-300 mb-1"><span className="w-3 h-1 rounded bg-[#a9c8ec]"></span>f(x) =</label>
                            <input id="fx" value={fx} onChange={(e) => setFx(e.target.value)} spellCheck="false" autoComplete="off" className="field w-full rounded-lg px-3 py-2 font-mono text-sm" placeholder="sin(x)" />
                            {errMsg(compiled.f) && <p className="text-xs text-ember mt-1">{errMsg(compiled.f)}</p>}
                        </div>
                        <div>
                            <label htmlFor="gx" className="flex items-center gap-2 text-xs text-steel-300 mb-1"><span className="w-3 h-1 rounded bg-[#ffb020]"></span>g(x) =</label>
                            <input id="gx" value={gx} onChange={(e) => setGx(e.target.value)} spellCheck="false" autoComplete="off" className="field w-full rounded-lg px-3 py-2 font-mono text-sm" placeholder="x^2/10" />
                            {errMsg(compiled.g) && <p className="text-xs text-ember mt-1">{errMsg(compiled.g)}</p>}
                        </div>
                    </div>
                    <div className="flex flex-wrap items-end gap-3 mb-3">
                        <div>
                            <label htmlFor="xmin" className="block text-xs text-steel-300 mb-1">x mínimo</label>
                            <input id="xmin" value={xmin} onChange={(e) => setXmin(e.target.value)} className="field w-24 rounded-lg px-3 py-1.5 font-mono text-sm" />
                        </div>
                        <div>
                            <label htmlFor="xmax" className="block text-xs text-steel-300 mb-1">x máximo</label>
                            <input id="xmax" value={xmax} onChange={(e) => setXmax(e.target.value)} className="field w-24 rounded-lg px-3 py-1.5 font-mono text-sm" />
                        </div>
                        <div className="flex gap-2 ml-auto">
                            <button onClick={() => zoom(0.7)} aria-label="Acercar" className="key eng-focus w-10 h-9 rounded-lg font-bold">+</button>
                            <button onClick={() => zoom(1 / 0.7)} aria-label="Alejar" className="key eng-focus w-10 h-9 rounded-lg font-bold">−</button>
                            <button onClick={() => { setXmin('-10'); setXmax('10'); }} className="key eng-focus px-3 h-9 rounded-lg text-sm">Restablecer</button>
                        </div>
                    </div>
                    {!range && <p className="text-xs text-ember mb-2">El valor mínimo de x debe ser menor que el máximo.</p>}
                    <canvas ref={canvasRef} onMouseMove={onMove} onMouseLeave={() => setHover(null)}
                        className="w-full rounded-lg border border-[#243245] cursor-crosshair" style={{ height: '320px', display: 'block' }}
                        role="img" aria-label="Gráfica de las funciones ingresadas"></canvas>
                    <div className="readout flex flex-wrap gap-x-6 gap-y-1 text-sm text-steel-300 mt-3 min-h-[1.5rem]">
                        {hover ? (<>
                            <span>x = <span className="text-white">{formatNum(hover.x)}</span></span>
                            <span className="text-[#a9c8ec]">f(x) = <span className="text-white">{readout(hover.f)}</span></span>
                            <span className="text-[#ffb020]">g(x) = <span className="text-white">{readout(hover.g)}</span></span>
                        </>) : <span className="text-steel-400">Pasa el cursor sobre la gráfica para leer valores. Acepta sin, cos, tan, ln, log, √, abs, exp, π y e; los ángulos van en radianes.</span>}
                    </div>
                </Card>
            );
        };

        // 3. BLOC DE NOTAS
        const NotesWidget = () => {
            const [note, setNote] = useState(() => store.get('ENTALPIA_note', ""));
            const handleChange = (e) => {
                setNote(e.target.value);
                store.set('ENTALPIA_note', e.target.value);
            };
            return (
                <Card className="flex flex-col h-full">
                    <WidgetTitle icon={<IconNote />} hint="Se guarda en este navegador">Notas rápidas</WidgetTitle>
                    <label htmlFor="noteArea" className="sr-only">Notas rápidas</label>
                    <textarea
                        id="noteArea"
                        className="field w-full flex-1 min-h-[180px] p-3 rounded-lg resize-none text-gray-200"
                        placeholder="Escribe recordatorios aquí..."
                        value={note}
                        onChange={handleChange}
                    />
                </Card>
            );
        };

        // 4. LISTA DE TAREAS (TODO)
        const TodoWidget = () => {
            const [tasks, setTasks] = useState(() => {
                try {
                    const saved = store.get('ENTALPIA_todos', null);
                    return saved ? JSON.parse(saved) : [{ id: 1, text: "Revisar certificaciones", completed: false }];
                } catch (e) { return [{ id: 1, text: "Revisar certificaciones", completed: false }]; }
            });
            const [input, setInput] = useState("");

            useEffect(() => { store.set('ENTALPIA_todos', JSON.stringify(tasks)); }, [tasks]);

            const addTask = () => {
                if (!input.trim()) return;
                playSound('click');
                setTasks([...tasks, { id: Date.now(), text: input, completed: false }]);
                setInput("");
            };
            const toggleTask = (id) => {
                setTasks(tasks.map(t => {
                    if (t.id === id) {
                        !t.completed ? playSound('success') : playSound('click');
                        return { ...t, completed: !t.completed };
                    }
                    return t;
                }));
            };
            const deleteTask = (id) => {
                playSound('delete');
                setTasks(tasks.filter(t => t.id !== id));
            };
            const pending = tasks.filter(t => !t.completed).length;

            return (
                <Card className="h-full flex flex-col">
                    <WidgetTitle icon={<IconCheck size={20} />} hint={`${pending} ${pending === 1 ? 'pendiente' : 'pendientes'}`}>Tareas pendientes</WidgetTitle>
                    <div className="flex gap-2 mb-4">
                        <label htmlFor="taskInput" className="sr-only">Nueva tarea</label>
                        <input
                            id="taskInput" type="text" value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addTask()}
                            placeholder="Nueva tarea..."
                            className="field flex-1 rounded-lg px-3 py-2 text-sm"
                        />
                        <button onClick={addTask} aria-label="Agregar tarea" className="metal-fill eng-focus p-2 rounded-lg">
                            <IconPlus />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-1 max-h-[220px] pr-1">
                        {tasks.length === 0 && <p className="text-sm text-steel-400">No hay tareas. Escribe la primera arriba.</p>}
                        {tasks.map((task) => (
                            <div key={task.id} className="group flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-[#243245]">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <button onClick={() => toggleTask(task.id)} aria-label={task.completed ? 'Marcar como pendiente' : 'Marcar como hecha'} className={`eng-focus flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-all ${task.completed ? 'bg-steel-500 border-steel-300 text-white' : 'border-gray-500 hover:border-steel-300'}`}>
                                        {task.completed && <IconCheck />}
                                    </button>
                                    <span className={`text-sm truncate transition-all ${task.completed ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
                                        {task.text}
                                    </span>
                                </div>
                                <button onClick={() => deleteTask(task.id)} aria-label="Eliminar tarea" className="eng-focus text-gray-500 hover:text-ember opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all">
                                    <IconTrash />
                                </button>
                            </div>
                        ))}
                    </div>
                </Card>
            );
        };

        // --- RELOJ (compacto, en el encabezado) ---
        const ClockChip = () => {
            const [time, setTime] = useState(new Date());
            useEffect(() => {
                const timer = setInterval(() => setTime(new Date()), 1000);
                return () => clearInterval(timer);
            }, []);
            return (
                <div className="flex items-center gap-3 text-steel-300">
                    <IconClock size={20} />
                    <div className="leading-tight">
                        <div className="readout text-lg font-bold text-white">{time.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</div>
                        <div className="text-xs text-steel-400">{time.toLocaleDateString('es-ES', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
                    </div>
                </div>
            );
        };

        // --- APP PRINCIPAL ---
        // --- EQUIPOS DE LA GALERÍA (dibujos SVG, lienzo 320×230, piso en y=212) ---
        const DEFS = (() => {
            const g = (id, c, h) => `<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">${c.map((k, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
            return g('eGr', ['#4a5a70', '#2b3747', '#161f2c']) + g('eAc', ['#eef4fb', '#b4c4d6', '#7288a2']) + g('eAm', ['#ffd672', '#f2a51d', '#b06f06'])
                + g('eAz', ['#8dbbf0', '#3f74b4', '#1d4375']) + g('eRo', ['#ff9a86', '#d8452f', '#8a2012']) + g('eVe', ['#86dcae', '#2f9a68', '#155238'])
                + g('ePa', ['#0b2030', '#0f3346', '#08161f']) + g('eLc', ['#cfe0b8', '#b2c795', '#93a977']) + g('ePl', ['#ffffff', '#dfe7f0'])
                + g('eTu', ['#5d7189', '#e4edf7', '#93a7be', '#46586f'], 1) + g('eCo', ['#0b1018', '#3a485b', '#0b1018'], 1) + g('eBr', ['rgba(255,255,255,.34)', 'rgba(255,255,255,0)'])
                + '<radialGradient id="eSo"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'
                + '<radialGradient id="eLe" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9fd2ff"/><stop offset=".35" stop-color="#2b5c92"/><stop offset="1" stop-color="#050a12"/></radialGradient>'
                + '<radialGradient id="ePe" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#8296ae"/><stop offset=".5" stop-color="#354356"/><stop offset="1" stop-color="#0e1520"/></radialGradient>';
        })();
        const eR = (x, y, w, h, r, f, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
        const eC = (x, y, r, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
        const eL = (d, c, w = 2, x2 = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x2}/>`;
        const eT = (x, y, t, s = 11, c = '#7ff0c4', x2 = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-family="Consolas,Menlo,monospace" font-weight="700" ${x2}>${t}</text>`;
        const MED = 'text-anchor="middle"';
        const eSombra = (x, w) => `<ellipse cx="${x}" cy="213" rx="${w}" ry="9" fill="url(#eSo)"/>`;
        // Carcasa con borde de luz y brillo superior
        const eCaja = (x, y, w, h, r, f) => eR(x, y, w, h, r, f, 'stroke="#05080d" stroke-width="1.5"') + eR(x + 2, y + 2, w - 4, h - 4, Math.max(r - 2, 1), 'none', 'stroke="#fff" stroke-opacity=".28"') + eR(x + 5, y + 4, w - 10, Math.min(h * .22, 20), Math.max(r - 4, 2), 'url(#eBr)');
        const eTor = (...p) => p.map(([x, y]) => eC(x, y, 3.4, 'url(#eAc)', 'stroke="#0a0f17" stroke-width=".8"') + eL(`M${x - 2} ${y - 1.4}L${x + 2} ${y + 1.4}`, '#26313f', 1)).join('');
        const ePan = (x, y, w, h, d, f = 'url(#ePa)') => eR(x - 4, y - 4, w + 8, h + 8, 6, '#070b11', 'stroke="#fff" stroke-opacity=".16"') + eR(x, y, w, h, 3, f) + d + `<path d="M${x} ${y}h${w * .5}l${-w * .22} ${h}h${-w * .28}z" fill="#fff" opacity=".06"/>`;
        const eTec = (x, y, w, h, t = '', f = 'url(#eGr)', c = '#e4eefa') => eR(x, y + 2, w, h, 4, '#04070b') + eR(x, y, w, h, 4, f, 'stroke="#0a0f17"') + eR(x + 1.5, y + 1.5, w - 3, h * .4, 3, 'url(#eBr)') + (t ? eT(x + w / 2, y + h / 2 + 3.6, t, 10, c, MED) : '');
        const eLuz = (x, y, c) => eC(x, y, 7, c, 'opacity=".28"') + eC(x, y, 3.6, c) + eC(x - 1, y - 1.2, 1.1, '#fff');
        const ePer = (x, y, r, a = 40) => eC(x, y + 2, r + 1, '#04070b') + eC(x, y, r, 'url(#ePe)', 'stroke="#05080d"') + `<g transform="rotate(${a} ${x} ${y})">` + eR(x - 2, y - r + 3, 4, r * .6, 2, '#ffd88a') + '</g>';
        const eEsc = (cx, cy, r, n, a0, a1, c) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, k = i % 5 ? 5 : 9; return eL(`M${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}L${(cx + Math.cos(a) * (r - k)).toFixed(1)} ${(cy + Math.sin(a) * (r - k)).toFixed(1)}`, c, i % 5 ? 1 : 2); }).join('');
        const eCar = (cx, cy, r, ang, t) => eC(cx, cy + 3, r + 3, '#04070b') + eC(cx, cy, r + 2, 'url(#eTu)', 'stroke="#05080d"') + eC(cx, cy, r - 6, 'url(#ePl)', 'stroke="#33404f"') + eEsc(cx, cy, r - 10, 20, 135, 405, '#1b2533') + eT(cx, cy + r * .5, t, Math.max(8, r * .17), '#33465e', MED)
            + `<g transform="rotate(${ang} ${cx} ${cy})"><path d="M${cx - 2.6} ${cy + 8}L${cx} ${cy - r + 18}L${cx + 2.6} ${cy + 8}z" fill="#d8452f"/></g>` + eC(cx, cy, 5, 'url(#eGr)') + `<path d="M${cx - r * .62} ${cy - r * .3}A${r * .7} ${r * .7} 0 0 1 ${cx + r * .35} ${cy - r * .6}" stroke="#fff" stroke-width="5" opacity=".45" fill="none" stroke-linecap="round"/>`;

        const EQUIPOS = {
            ocr: () => eSombra(160, 130) // escáner de cama plana
                + '<path d="M62 96L84 22H248L262 96z" fill="url(#eGr)" stroke="#05080d"/><path d="M76 90L94 30H238L249 90z" fill="#dfe8f2"/>'
                + eCaja(38, 128, 244, 78, 10, 'url(#eGr)') + '<path d="M50 128L66 96H254L270 128z" fill="url(#eAc)" stroke="#05080d"/><path d="M70 124L82 100H238L250 124z" fill="#0b2030"/>'
                + '<path d="M104 122L112 102H200L203 122z" fill="#fff"/>' + eL('M118 107H190M116 112H192M115 117H176', '#8094ab', 1.6) + eR(76, 110, 168, 4, 2, '#7ff0c4') + eR(70, 106, 180, 12, 6, '#7ff0c4', 'opacity=".25"')
                + ePan(56, 150, 104, 34, eT(63, 164, 'IMG > TXT', 11) + eT(63, 178, 'Aa Bb 123', 10, '#a9c8ec')) + eTec(180, 152, 40, 24, 'SCAN', 'url(#eAz)', '#fff') + eTec(228, 152, 20, 24, '+') + eLuz(262, 164, '#5fcf9b') + eTor([48, 198], [272, 198]),
            video: () => eSombra(156, 104) // videocámara
                + eL('M160 176L120 210M160 176L200 210M160 176V210', '#5d7189', 6) + eR(140, 168, 40, 12, 4, 'url(#eAc)')
                + '<path d="M96 60Q100 34 130 34H188Q206 34 206 56" stroke="url(#eGr)" stroke-width="12" fill="none"/>' + eCaja(70, 58, 158, 112, 14, 'url(#eGr)')
                + '<path d="M228 78L274 62V166L228 150z" fill="url(#eCo)" stroke="#05080d"/>' + `<ellipse cx="274" cy="114" rx="14" ry="52" fill="#0b1018" stroke="#a9bdd3" stroke-width="2"/><ellipse cx="275" cy="114" rx="9" ry="38" fill="url(#eLe)"/>`
                + ePan(86, 78, 104, 62, eR(94, 88, 60, 40, 3, '#143c55', 'stroke="#5d8cc4"') + '<path d="M116 98L134 108L116 118z" fill="#a9c8ec"/>' + eT(160, 97, 'REC', 10, '#ff7a66') + eT(160, 122, '02:14', 9, '#d3e0ef')) + eLuz(206, 84, '#ff4b36') + ePer(207, 118, 13, 30) + eTec(88, 150, 26, 12) + eTec(120, 150, 26, 12) + eTec(152, 150, 26, 12),
            voz: () => eSombra(160, 126) // radio parlante
                + eL('M232 58L272 14', '#a9bdd3', 3) + eC(272, 14, 4, 'url(#eAc)') + '<path d="M96 56V40Q96 32 104 32H196Q204 32 204 40V56" stroke="url(#eAc)" stroke-width="7" fill="none"/>'
                + eCaja(40, 54, 240, 154, 18, 'url(#eRo)') + eC(108, 134, 58, '#0b1018') + eC(108, 134, 54, 'url(#eGr)') + Array.from({ length: 6 }, (_, i) => eC(108, 134, 50 - i * 8, 'none', 'stroke="#0a0f17" stroke-width="2.6"')).join('') + eC(108, 134, 13, 'url(#ePe)')
                + ePan(184, 78, 80, 42, eL('M190 99h5l3-9 5 20 5-30 5 34 5-24 5 14 4-5h13', '#7ff0c4', 2)) + eT(224, 138, 'TEXTO  VOZ', 9, '#ffe3dc', MED) + ePer(202, 164, 14, -40) + ePer(246, 164, 14, 60) + eTec(188, 188, 32, 12) + eTec(228, 188, 32, 12) + eTor([52, 66], [268, 66], [268, 196]),
            cobro: () => eSombra(160, 104) // impresora de recibos
                + '<path d="M104 104V14l8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6V104z" fill="url(#ePl)"/>' + eT(160, 40, 'CUENTA DE COBRO', 9, '#173a6b', MED) + eL('M116 50H204M116 60H170M116 70H178M116 80H164', '#93a7be', 2) + eL('M188 60H204M188 70H204M188 80H204', '#33465e', 2) + eT(204, 96, '$ 1.250', 11, '#17663f', 'text-anchor="end"')
                + eCaja(62, 98, 196, 108, 14, 'url(#eGr)') + eR(92, 102, 136, 9, 4, '#04070b') + ePan(80, 128, 92, 32, eT(88, 143, 'TOTAL', 9, '#a9c8ec') + eT(88, 156, '$ 1.250', 12)) + eTec(188, 126, 52, 22, 'EMITIR', 'url(#eVe)', '#fff') + eTec(188, 156, 23, 14) + eTec(217, 156, 23, 14) + Array.from({ length: 6 }, (_, i) => eR(80 + i * 16, 176, 10, 14, 3, '#0b1018')).join('') + eLuz(234, 186, '#5fcf9b'),
            chat: () => eSombra(158, 92) // par de radios
                + [[84, '#eGr', '-6'], [172, '#eAm', '5']].map(([x, f, a], i) => `<g transform="rotate(${a} ${x + 32} 210)">` + eR(x + 8, 10, 11, 62, 5, '#0f1620', 'stroke="#3a485b"') + eR(x + 42, 54, 14, 14, 3, 'url(#eGr)') + eCaja(x, 64, 64, 144, 12, `url(${f})`) + ePan(x + 10, 78, 44, 30, eT(x + 14, 91, i ? 'INSE' : 'CH 01', 10) + eL(`M${x + 14} 100h6M${x + 24} 100h12`, '#a9c8ec', 2)) + eTec(x + 9, 118, 20, 12) + eTec(x + 35, 118, 20, 12) + Array.from({ length: 5 }, (_, k) => eR(x + 13, 142 + k * 9, 38, 4, 2, '#0b1018')).join('') + eLuz(x + 32, 195, i ? '#5fcf9b' : '#ff7a66') + '</g>').join('')
                + eL('M146 34q14-10 28 0M152 44q8-6 16 0', '#7ff0c4', 3),
            ats: () => eSombra(150, 112) // tabla con casco
                + eCaja(62, 26, 138, 182, 10, 'url(#eAz)') + eR(74, 44, 114, 152, 3, 'url(#ePl)') + eR(102, 16, 58, 26, 6, 'url(#eTu)', 'stroke="#05080d"') + eC(131, 24, 5, '#0f1620') + eT(131, 62, 'ATS', 14, '#173a6b', MED)
                + [78, 98, 118, 138].map((y, i) => eR(84, y, 12, 12, 2, i < 3 ? 'url(#eVe)' : '#fff', 'stroke="#33465e"') + (i < 3 ? eL(`M87 ${y + 6}l3 3 5-6`, '#fff', 2) : '') + eL(`M104 ${y + 4}H176M104 ${y + 10}H${150 + i * 6}`, '#a9b9cb', 2)).join('') + eL('M86 178q8-14 14-2t14-4 14 2', '#173a6b', 1.8)
                + '<path d="M168 196Q168 138 218 138T268 196z" fill="url(#eAm)" stroke="#05080d"/><path d="M206 140Q206 130 218 130T230 140V176H206z" fill="url(#eAm)" stroke="#8a5604"/><path d="M180 178Q184 154 200 148" stroke="#fff" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/>' + eR(156, 192, 126, 14, 7, 'url(#eAm)', 'stroke="#05080d"'),
            docs: () => eSombra(160, 88) // archivador
                + eCaja(86, 14, 148, 194, 6, 'url(#eGr)') + eR(94, 22, 132, 50, 4, 'url(#eAz)', 'stroke="#05080d"') + eR(94, 152, 132, 50, 4, 'url(#eAz)', 'stroke="#05080d"')
                + [['#f4e2b8', 104], ['#e9eef5', 120], ['#f4e2b8', 138], ['#cfe0f4', 156], ['#f4e2b8', 174], ['#e9eef5', 192]].map(([c, x], i) => `<path d="M${x} 100V${66 + i % 3 * 5}h10l3 5h14V100z" fill="${c}" stroke="#4d5b6e" stroke-width=".8"/>`).join('')
                + '<path d="M72 98H248L242 146H78z" fill="url(#eAz)" stroke="#05080d"/><path d="M76 100H244l-1 8H77z" fill="url(#eBr)"/>'
                + [[34, 'NTC'], [110, 'CENTRALDOCS'], [164, 'GUÍAS']].map(([y, t]) => eR(118, y, 84, 15, 2, 'url(#ePl)', 'stroke="#33465e"') + eT(160, y + 11, t, 9.5, '#173a6b', MED) + eR(138, y + 21, 44, 7, 3, 'url(#eTu)', 'stroke="#0a0f17"')).join(''),
            anemo: () => eSombra(166, 104) // anemómetro de aspas
                + eL('M96 128V150Q96 186 130 186H190', '#0b1018', 9) + eL('M96 128V150Q96 186 130 186H190', '#3a485b', 4) + eR(88, 118, 16, 34, 5, 'url(#eGr)')
                + eC(96, 70, 54, 'url(#eTu)', 'stroke="#05080d"') + eC(96, 70, 45, '#070c13') + Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45} 96 70)" d="M96 66Q112 58 108 30Q92 32 92 64z" fill="url(#eAz)" stroke="#0a1626"/>`).join('') + eC(96, 70, 10, 'url(#eAc)', 'stroke="#05080d"')
                + eCaja(176, 24, 96, 184, 14, 'url(#eAm)') + ePan(188, 42, 72, 52, eT(194, 64, '2,4', 20, '#1b2b12') + eT(256, 64, 'm/s', 9, '#1b2b12', 'text-anchor="end"') + eT(194, 84, '18,6 kW', 11, '#1b2b12'), 'url(#eLc)') + [0, 1, 2, 3, 4, 5].map(i => eTec(188 + i % 3 * 25, 112 + (i / 3 | 0) * 24, 21, 16, ['L', 'A', 'H', '×', '÷', '='][i])).join('') + ePer(224, 182, 14, 20),
            multi: () => eSombra(160, 92) // multímetro
                + eCaja(92, 10, 136, 198, 16, 'url(#eAm)') + eCaja(100, 18, 120, 182, 12, 'url(#eGr)') + ePan(112, 32, 96, 44, eT(204, 60, '101,325', 20, '#1b2b12', 'text-anchor="end"') + eT(204, 72, 'kPa = 1 atm', 9, '#1b2b12', 'text-anchor="end"'), 'url(#eLc)')
                + ['m', 'kg', 's', 'Pa', 'J', 'W', 'K', 'N'].map((u, i) => { const a = (i * 45 - 90) * Math.PI / 180; return eT((160 + Math.cos(a) * 41).toFixed(1), (130 + Math.sin(a) * 38 + 4).toFixed(1), u, 11, i === 3 ? '#ffb020' : '#d3e0ef', MED); }).join('') + ePer(160, 130, 26, 135)
                + [[122, '#d8452f'], [160, '#0b1018'], [198, '#3f74b4']].map(([x, c]) => eC(x, 186, 8, c, 'stroke="#a9bdd3" stroke-width="2"') + eC(x, 186, 3.4, '#04070b')).join('') + eL('M122 186Q70 210 58 150T46 60', '#c23a26', 5) + eR(41, 26, 10, 38, 4, 'url(#eRo)') + eL('M46 26V10', '#d3e0ef', 3) + eL('M198 186Q254 208 262 150T276 60', '#111821', 5) + eR(271, 26, 10, 38, 4, 'url(#eGr)', 'stroke="#4a5a70"') + eL('M276 26V10', '#d3e0ef', 3),
            glp: () => eSombra(160, 116) // cilindro sobre báscula
                + eR(96, 38, 88, 138, 26, 'url(#eTu)', 'stroke="#05080d"') + eR(96, 88, 88, 32, 0, '#d8452f') + eT(140, 111, 'GLP', 20, '#fff', MED) + '<path d="M112 42V20Q112 14 118 14H162Q168 14 168 20V42" fill="none" stroke="url(#eAc)" stroke-width="7"/>' + eR(131, 24, 18, 16, 3, 'url(#eAm)', 'stroke="#05080d"') + eR(122, 18, 36, 7, 3, 'url(#eRo)') + eR(106, 58, 9, 98, 5, '#fff', 'opacity=".4"') + eR(102, 168, 76, 12, 3, 'url(#eGr)')
                + '<path d="M66 180H214L230 192H50z" fill="url(#eAc)" stroke="#05080d"/>' + eCaja(48, 190, 184, 18, 5, 'url(#eGr)') + eR(238, 104, 8, 100, 3, 'url(#eTu)') + eCaja(196, 44, 92, 74, 10, 'url(#eGr)') + ePan(206, 56, 72, 50, eT(211, 71, '33,0 kg', 12) + eT(211, 86, '16,1 gal', 11, '#a9c8ec') + eT(211, 100, '1,5 MBTU', 10, '#ffd88a')),
            alti: () => eSombra(160, 100) // altímetro
                + eCaja(64, 180, 192, 28, 8, 'url(#eGr)') + eR(112, 186, 96, 16, 3, 'url(#eAm)') + eT(160, 198, 'NTC 3631 · D', 11, '#2a1a02', MED) + eCar(160, 91, 83, 38, 'm s. n. m.')
                + '<path d="M112 120L138 84L153 105L168 77L206 120z" fill="#3f74b4" opacity=".28"/>' + eT(160, 57, '260', 19, '#173a6b', MED) + eL('M106 134A69 69 0 0 1 103 53', '#2f9a68', 5, 'opacity=".9"'),
            ducto: () => eSombra(160, 124) // ducto con manómetro de tiro
                + eR(66, 74, 60, 134, 2, 'url(#eTu)', 'stroke="#05080d"') + [98, 152].map(y => eR(62, y, 68, 10, 3, 'url(#eTu)', 'stroke="#05080d"')).join('') + eR(76, 44, 40, 32, 0, 'url(#eCo)') + '<path d="M48 48L96 16L144 48z" fill="url(#eAc)" stroke="#05080d"/>' + eR(56, 70, 80, 9, 4, 'url(#eTu)', 'stroke="#05080d"')
                + eL('M140 36q10-10 20 0t20 0M146 22q8-8 16 0t16 0', '#7f9bbb', 3, 'opacity=".7"') + eL('M126 128H150Q166 128 166 150V164', '#c23a26', 5) + eR(118, 122, 14, 12, 3, 'url(#eAm)') + eCaja(168, 62, 112, 146, 12, 'url(#eAz)') + eCar(224, 114, 38, -30, 'Pa') + ePan(184, 166, 80, 26, eT(224, 183, 'TIRO -12', 12, '#7ff0c4', MED)) + eTor([178, 72], [270, 72], [178, 198], [270, 198]),
            gases: () => eSombra(160, 116) // analizador con sonda
                + eL('M150 196Q90 214 72 170T64 104', '#0b1018', 8) + eL('M150 196Q90 214 72 170T64 104', '#3a485b', 3.5) + '<g transform="rotate(-10 64 90)">' + eR(56, 66, 17, 52, 6, 'url(#eRo)', 'stroke="#05080d"') + eR(61, 6, 7, 62, 3, 'url(#eTu)') + '</g>'
                + eCaja(122, 12, 132, 196, 18, 'url(#eAz)') + eCaja(130, 20, 116, 180, 12, 'url(#eGr)') + ePan(142, 34, 92, 78, [['CO', '42 ppm', '#7ff0c4'], ['O₂', '6,1 %', '#a9c8ec'], ['TIRO', '-9 Pa', '#ffd88a'], ['REVOCO', 'NO', '#7ff0c4']].map(([a, b, c], i) => eT(147, 50 + i * 18, a, 10, '#d3e0ef') + eT(230, 50 + i * 18, b, 11, c, 'text-anchor="end"')).join(''))
                + eTec(144, 128, 26, 16, 'F1') + eTec(175, 128, 26, 16, 'F2') + eTec(206, 128, 26, 16, 'F3') + eC(188, 172, 21, '#04070b') + eC(188, 170, 20, 'url(#ePe)') + eL('M182 170l4 5 9-10', '#7ff0c4', 3) + eLuz(150, 184, '#5fcf9b') + eLuz(226, 184, '#ffb020'),
            laser: () => eSombra(196, 82) // distanciómetro láser
                + eR(14, 20, 12, 188, 2, 'url(#eAc)', 'stroke="#05080d"') + eR(26, 62, 26, 34, 3, 'url(#eTu)', 'stroke="#05080d"') + eC(58, 79, 12, 'none', 'stroke="#ff4b36" stroke-width="2"') + eL('M58 79H150', '#ff4b36', 7, 'opacity=".25"') + eL('M58 79H150', '#ff6b57', 2.4) + eC(58, 79, 4, '#ff4b36')
                + eL('M58 122V112M58 117H150M150 122V112', '#a9bdd3', 1.6) + eT(104, 134, 'd = 0,64', 11, '#d3e0ef', MED) + eCaja(150, 16, 104, 192, 16, 'url(#eAm)') + eCaja(158, 24, 88, 176, 11, 'url(#eGr)') + eR(145, 68, 10, 22, 3, '#0b1018') + eC(148, 79, 4, '#ff6b57')
                + ePan(168, 38, 68, 58, eT(232, 56, '0,30', 11, '#a9c8ec', 'text-anchor="end"') + eT(232, 72, '1,20', 11, '#a9c8ec', 'text-anchor="end"') + eT(232, 91, '0,64 m', 15, '#7ff0c4', 'text-anchor="end"')) + eTec(180, 112, 44, 26, 'MEDIR', 'url(#eRo)', '#fff') + [0, 1, 2, 3].map(i => eTec(170 + i % 2 * 36, 150 + (i / 2 | 0) * 22, 28, 15, ['+', '-', '△', '□'][i])).join(''),
            boro: () => eSombra(168, 110) // cámara de inspección con cable
                + eL('M206 176Q230 214 160 206T36 178Q14 140 44 108T84 52', '#05080d', 11) + eL('M206 176Q230 214 160 206T36 178Q14 140 44 108T84 52', '#4a5a70', 5) + '<g transform="rotate(24 90 36)">' + eR(80, 18, 20, 38, 6, 'url(#eTu)', 'stroke="#05080d"') + eC(90, 20, 9, 'url(#eLe)', 'stroke="#d3e0ef" stroke-width="2"') + '</g>' + '<path d="M98 14L126 0H64z" fill="#ffe7a8" opacity=".25"/>'
                + eCaja(178, 128, 56, 80, 16, 'url(#eAm)') + eCaja(116, 20, 172, 120, 16, 'url(#eAm)') + ePan(130, 34, 122, 92, eR(130, 34, 122, 92, 3, '#0a1520') + '<path d="M130 34L172 64V96L130 126z" fill="#31465c"/><path d="M252 34L210 64V96L252 126z" fill="#24374a"/><path d="M130 34H252L210 64H172z" fill="#46607a"/><path d="M130 126H252L210 96H172z" fill="#1a2a3a"/>' + eR(172, 64, 38, 32, 0, '#a9d4ff') + eL('M136 60L172 74M136 92L172 88M246 60L210 74M246 92L210 88', '#0a1520', 1.4) + eT(136, 46, 'VACÍO', 9, '#7ff0c4') + eT(246, 121, '3,2 m²', 10, '#ffd88a', 'text-anchor="end"')) + eTec(262, 48, 16, 16) + eTec(262, 74, 16, 16) + eLuz(270, 112, '#ff4b36') + eTec(192, 152, 28, 16, 'OK'),
            detector: () => eSombra(160, 84) // detector de CO de pared
                + '<g transform="translate(0 16)">' + eCaja(88, 24, 144, 168, 28, 'url(#ePl)')
                + Array.from({ length: 5 }, (_, i) => eR(118, 42 + i * 8, 84, 3.6, 2, '#51647b')).join('') + ePan(112, 92, 96, 40, eT(204, 117, '9', 24, '#ff7a66', 'text-anchor="end"') + eT(118, 108, 'CO', 11, '#d3e0ef') + eT(118, 124, 'ppm', 10, '#a9c8ec')) + eLuz(118, 160, '#5fcf9b') + eLuz(136, 160, '#ffb020') + eTec(154, 150, 52, 20, 'PRUEBA', 'url(#eAz)', '#fff') + eT(160, 183, 'TIPO A', 9, '#51647b', MED) + '</g>',
            rejilla: () => eSombra(160, 116) // rejilla de ventilación con medidor
                + eCaja(34, 18, 160, 190, 6, 'url(#eAc)') + eR(48, 32, 132, 162, 3, '#070c13') + Array.from({ length: 9 }, (_, i) => `<path d="M50 ${36 + i * 17.5}H178L172 ${49 + i * 17.5}H56z" fill="url(#eTu)" stroke="#1b2533" stroke-width=".8"/>`).join('') + eTor([41, 25], [187, 25], [41, 201], [187, 201])
                + eL('M196 62h34q14 0 14-12t-12-12M196 78h54q14 0 14 12', '#a9c8ec', 4, 'opacity=".8"') + eCaja(178, 104, 110, 104, 12, 'url(#eVe)') + ePan(190, 118, 86, 44, eT(195, 133, 'ÁREA LIBRE', 9.5, '#d3e0ef') + eT(272, 153, '645 cm²', 14, '#7ff0c4', 'text-anchor="end"')) + [0, 1, 2].map(i => eTec(190 + i * 30, 178, 26, 16, '✓')).join(''),
            maqueta: () => eSombra(160, 124) // maqueta de apartaestudio
                + eCaja(34, 184, 252, 24, 6, 'url(#eGr)') + eR(118, 189, 84, 14, 2, 'url(#eAm)') + eT(160, 200, 'ANEXO B', 10, '#2a1a02', MED) + '<path d="M160 100L276 148L160 190L44 148z" fill="#b58a56" stroke="#05080d"/>' + eL('M83 162L199 114M121 176L237 131M83 134L199 176M121 117L237 162', '#8d683b', 1.2)
                + '<path d="M44 148V62L160 18V100z" fill="#dfe8f2" stroke="#05080d"/><path d="M160 18L276 62V148L160 100z" fill="#b4c4d6" stroke="#05080d"/>' + '<path d="M70 114V78L106 64V98z" fill="#8dbbf0" stroke="#4d5b6e" stroke-width="3"/>' + eL('M88 71V106M70 96L106 81', '#4d5b6e', 2)
                + '<path d="M186 66L214 77V105L186 93z" fill="#fff" stroke="#33465e"/>' + eC(200, 86, 5, '#d8452f') + eL('M200 71V48', '#7288a2', 8) + '<path d="M196 142L228 130L252 140L220 153z" fill="#4a5a70" stroke="#05080d"/><path d="M196 142V158L220 169V153z" fill="#2b3747" stroke="#05080d"/><path d="M220 153V169L252 156V140z" fill="#1c2636" stroke="#05080d"/><ellipse cx="216" cy="142" rx="7" ry="3" fill="#ffb020"/><ellipse cx="232" cy="141" rx="7" ry="3" fill="#ffb020"/>'
                + '<path d="M88 146L122 133L152 146L118 160z" fill="url(#eAz)" stroke="#05080d"/><path d="M88 146V154L118 168V160z" fill="#1d4375"/><path d="M118 160V168L152 154V146z" fill="#17365f"/><path d="M96 145L112 139L122 143L106 150z" fill="#fff"/>'
        };
        const Equipo = ({ id }) => <svg viewBox="0 0 320 226" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EQUIPOS[id]() }} />;

        // --- GALERÍA: un solo estante que se recorre, por categoría o buscando ---
        const EXTENSIONES = [
            { eq: 'ocr', cat: 'oficina', name: 'OCR', desc: 'Convierte imágenes en texto editable.', url: '../extensiones/app_ocr_v1.html' },
            { eq: 'video', cat: 'oficina', name: 'Grabar pantalla', desc: 'Graba tu pantalla para tutoriales y evidencias.', url: '../extensiones/app_grabar_pantalla_v1.html' },
            { eq: 'voz', cat: 'oficina', name: 'Texto a voz', desc: 'Convierte texto escrito en audio.', url: '../extensiones/aap_texto_a_voz.html' },
            { eq: 'cobro', cat: 'oficina', name: 'Generador ctas de cobro', desc: 'Genera cuentas de cobro listas para enviar.', url: '../extensiones/generador_ctas_de_cobro.html' },
            { eq: 'chat', cat: 'oficina', name: 'Chat INSE', desc: 'Mensajería interna de INSE.', url: '../inse/Mensajeria _INSE.html' },
            { eq: 'ats', cat: 'oficina', name: 'ATS', desc: 'Abre la herramienta ATS.', url: '../extensiones/atsV1.html' },
            { eq: 'docs', cat: 'oficina', name: 'CentralDocs', desc: 'Biblioteca técnica y normativa, con un bibliotecario que orienta la consulta.', url: '../AppsPlataforma/app_gestor_normativo.html' },
            { eq: 'anemo', cat: 'calculo', name: 'Calculadora de ventilación', desc: 'Ventilación de un recinto según sus dimensiones y la potencia instalada.', url: '../AppsPlataforma/Calculadora de ventilacion 3631 V_Libre.html' },
            { eq: 'multi', cat: 'calculo', name: 'Convertidor SIM', desc: 'Convierte unidades de magnitudes físicas del sistema internacional.', url: '../AppsPlataforma/Convertidor de unidades Todas las unidades.html' },
            { eq: 'glp', cat: 'calculo', name: 'Convertidor universal GLP', desc: 'Convierte kg, galones, m³, BTU y kWh de gas LP.', url: '../AppsPlataforma/app_convertidor_universal_glp.html' },
            { eq: 'alti', cat: 'validacion', name: 'Ventilación recintos 260 msnm', desc: 'NTC 3631: método alternativo para recintos hasta 260 metros sobre el nivel del mar.', url: '../AppsPlataforma/AppEvaluaAnexoDNTC3631_V1Libre.html' },
            { eq: 'ducto', cat: 'validacion', name: 'Sistemas de evacuación', desc: 'NTC 3833: dimensionamiento y construcción de la evacuación de productos de la combustión.', url: '../AppsPlataforma/AppEvaluaNral4_NTC3833_V1Libre.html' },
            { eq: 'gases', cat: 'validacion', name: 'Verificaciones artefacto instalado', desc: 'NTC 3833: condiciones de instalación de artefactos que operan con gas.', url: '../AppsPlataforma/AppEvaluaNral5_NTC3833_V1Libre.html' },
            { eq: 'laser', cat: 'validacion', name: 'Localización extremos terminales', desc: 'NTC 3833: revisa si los puntos de descarga cumplen las distancias mínimas.', url: '../AppsPlataforma/AppEvaluaNral6_NTC3833_V1Libre.html' },
            { eq: 'boro', cat: 'validacion', name: 'Inspector de vacíos internos', desc: 'Evalúa un vacío interno según su uso: evacuación, ventilación o ambos.', url: '../AppsPlataforma/AppInspectorVaciosInternos_V1libre.html' },
            { eq: 'detector', cat: 'validacion', name: 'Ubicación de artefactos Tipo A', desc: 'NTC 3833: relación entre potencia y volumen, y CO ambiente.', url: '../AppsPlataforma/AppNral3_NTC3833_ReqUbicaArtefTipoA.html' },
            { eq: 'rejilla', cat: 'validacion', name: 'Inspector de ventilación', desc: 'NTC 3631: volumen, aberturas y lista de verificación del recinto.', url: '../AppsPlataforma/Calculadora de ventilacion 3631 V_Pro.html' },
            { eq: 'maqueta', cat: 'validacion', name: 'Evalúa monoespacio', desc: 'NTC 3631 Anexo B: potencia máxima, ubicación y ventilación.', url: '../AppsPlataforma/app_anexo_b_ntc_3631.html' }
        ];
        const CATEGORIAS = [['todas', 'Todas'], ['oficina', 'Oficina y gestión'], ['calculo', 'Calculadoras y convertidores'], ['validacion', 'Validaciones técnicas']];
        const plano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

        const Galeria = () => {
            const [cat, setCat] = useState('todas');
            const [busca, setBusca] = useState('');
            const [borde, setBorde] = useState([true, true]); // [en el inicio, en el final]
            const ref = useRef(null);
            const q = plano(busca.trim());
            const lista = EXTENSIONES.filter(x => q
                ? q.split(/\s+/).every(p => plano(x.name + ' ' + x.desc + ' ' + CATEGORIAS.find(c => c[0] === x.cat)[1]).includes(p))
                : cat === 'todas' || x.cat === cat);
            const medir = () => { const e = ref.current; if (e) setBorde([e.scrollLeft < 4, e.scrollLeft + e.clientWidth > e.scrollWidth - 4]); };
            useEffect(() => { if (ref.current) ref.current.scrollLeft = 0; medir(); }, [cat, q]);
            useEffect(() => { window.addEventListener('resize', medir); return () => window.removeEventListener('resize', medir); }, []);
            const mover = (d) => { playSound('click'); ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
            return (
                <section aria-labelledby="h-gal">
                    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs dangerouslySetInnerHTML={{ __html: DEFS }} /></svg>
                    <div className="gal-cab">
                        <div>
                            <h2 id="h-gal" className="text-2xl md:text-3xl font-bold text-white">Galería de extensiones</h2>
                            <p className="text-steel-400 mt-1 max-w-[60ch]">Toma un equipo del estante: se abre en una pestaña nueva.</p>
                        </div>
                        <input type="search" className="field gal-busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: ventilación, GLP, 3833..." aria-label="Buscar una extensión" />
                    </div>
                    <div className="gal-cats" role="group" aria-label="Categorías">
                        {CATEGORIAS.map(([id, t]) => (
                            <button key={id} aria-pressed={!q && cat === id} onClick={() => { playSound('click'); setBusca(''); setCat(id); }} className="key eng-focus">{t} <span>{id === 'todas' ? EXTENSIONES.length : EXTENSIONES.filter(x => x.cat === id).length}</span></button>
                        ))}
                    </div>
                    <div className="gal-marco">
                        <button className="key eng-focus gal-fl" style={{ left: 8 }} aria-label="Ver anteriores" hidden={borde[0]} onClick={() => mover(-1)}>‹</button>
                        <div className="gal-est" ref={ref} onScroll={medir}>
                            {lista.map(x => (
                                <a key={x.eq} href={x.url} target="_blank" rel="noopener noreferrer" className="gal-eq eng-focus">
                                    <Equipo id={x.eq} />
                                    <span className="gal-placa"><h3>{x.name}</h3><p>{x.desc}</p></span>
                                </a>
                            ))}
                            {!lista.length && <p className="gal-nada">No hay una extensión con ese nombre. Prueba con otra palabra.</p>}
                        </div>
                        <button className="key eng-focus gal-fl" style={{ right: 8 }} aria-label="Ver siguientes" hidden={borde[1]} onClick={() => mover(1)}>›</button>
                    </div>
                </section>
            );
        };

        const App = () => {
            const [sound, setSound] = useState(soundOn);
            const toggleSound = () => {
                soundOn = !soundOn;
                store.set('ENTALPIA_sound', soundOn ? '1' : '0');
                setSound(soundOn);
            };

            return (
                <div className="min-h-screen font-sans">
                    <header className="border-b border-[#243245] bg-ti950/90 backdrop-blur sticky top-0 z-30">
                        <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <img src="data:image/webp;base64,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" alt="Logo de Entalpía" className="h-11 w-auto" />
                                <div className="leading-tight">
                                    <h1 className="metal-text text-2xl font-bold tracking-tight">Entalpía <span className="font-light text-steel-400">Extensiones</span></h1>
                                    <p className="text-steel-400 text-sm">Herramientas de gestión e ingeniería</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="hidden md:flex items-center gap-2 text-xs">
                                    <span className="px-3 py-1.5 rounded-full border border-[#243245] bg-ti800 text-steel-300">Patrocinado: software de uso libre</span>
                                    <span className="px-3 py-1.5 rounded-full border border-[#243245] bg-ti800 text-steel-300 flex items-center gap-2"><span className="live-dot"></span>Activo</span>
                                </div>
                                <ClockChip />
                                <button onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Desactivar sonidos' : 'Activar sonidos'} title={sound ? 'Sonidos activados' : 'Sonidos desactivados'} className="key eng-focus w-10 h-10 rounded-full flex items-center justify-center">
                                    <IconSound off={!sound} />
                                </button>
                            </div>
                        </div>
                    </header>

                    <main className="max-w-6xl mx-auto px-4 md:px-6 py-10 space-y-14">
                        <Galeria />

                        {/* Herramientas */}
                        <section aria-labelledby="h-tools">
                            <h2 id="h-tools" className="text-2xl md:text-3xl font-bold text-white">Herramientas</h2>
                            <p className="text-steel-400 mt-1 max-w-[60ch]">Funcionan directamente en esta página, sin instalar nada.</p>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                                <CalculatorWidget />
                                <GraphWidget />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                <NotesWidget />
                                <TodoWidget />
                            </div>
                        </section>
                    </main>
                    
                    <footer className="max-w-6xl mx-auto px-4 md:px-6 pb-10 text-center text-gray-600 text-xs border-t border-[#1a2535] pt-6">
                        <p>Desarrollado para Industrias IA Col. - 2026</p>
                    </footer>
                </div>
            );
        };

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);
    
