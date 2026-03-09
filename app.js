/* ============================================================
   ASM Quick Ref — App v2
   SPA 路由 · 搜索 · 位运算计算器 · 调用约定
   ============================================================ */
(() => {
"use strict";

/* ---------- DOM ---------- */
const $ = id => document.getElementById(id);
const topbar      = $("topbar");
const brandHome   = $("brandHome");
const searchInput = $("searchInput");
const heroSearch  = $("heroSearchInput");
const searchCount = $("searchCount");
const searchKbd   = $("searchKbd");
const wholeWordBtn     = $("wholeWordBtn");
const heroWholeWordBtn = $("heroWholeWordBtn");

const homePage    = $("homePage");
const resultsPage = $("resultsPage");
const resultsHeader = $("resultsHeader");
const resultsList = $("resultsList");
const calcPage    = $("calcPage");
const callingPage = $("callingPage");

const calcA       = $("calcA");
const calcB       = $("calcB");
const calcBRow    = $("calcBRow");
const calcOps     = $("calcOps");
const calcWidth   = $("calcWidth");
const calcResult  = $("calcResult");
const truthGrid   = $("truthGrid");
const callingContent = $("callingContent");

/* ---------- 分类信息 ---------- */
const CATEGORY_LABELS = {
    data:"数据传送",arithmetic:"算术运算",logic:"逻辑 / 位运算",
    shift:"移位操作",jump:"跳转指令",flag:"标志位",
    stack:"栈 / 函数调用",string:"串操作",control:"控制 / 系统"
};

/* ---------- 全词匹配 ---------- */
let wholeWord = false;
function toggleWholeWord() {
    wholeWord = !wholeWord;
    wholeWordBtn.classList.toggle("active", wholeWord);
    heroWholeWordBtn.classList.toggle("active", wholeWord);
    /* 如果已有搜索词，立即重新搜索 */
    if (searchInput.value.trim()) debounceSearch();
}
wholeWordBtn.addEventListener("click", toggleWholeWord);
heroWholeWordBtn.addEventListener("click", toggleWholeWord);

/* ======================================
   页面路由
   ====================================== */
const pages = [homePage, resultsPage, calcPage, callingPage];
function showPage(page) {
    pages.forEach(p => p.classList.add("hidden"));
    page.classList.remove("hidden");
    /* 首页隐藏整个顶栏，其他页面显示 */
    topbar.classList.toggle("hidden", page === homePage);
    window.scrollTo(0,0);
}

/* 首页 */
function goHome() {
    showPage(homePage);
    searchInput.value = "";
    heroSearch.value = "";
    searchCount.textContent = "";
    searchKbd.style.display = "";
}

/* 品牌点击 → 首页 */
brandHome.addEventListener("click", e => { e.preventDefault(); goHome(); });
$("calcBack").addEventListener("click", e => { e.preventDefault(); goHome(); });
$("callingBack").addEventListener("click", e => { e.preventDefault(); goHome(); });

/* 分类卡片 */
document.querySelectorAll(".cat-card").forEach(card => {
    card.addEventListener("click", e => {
        e.preventDefault();
        const cat = card.dataset.category;
        if (cat === "calling") { renderCallingPage(); showPage(callingPage); return; }
        if (cat === "bitcalc")  { initCalc(); showPage(calcPage); return; }
        showCategoryResults(cat);
    });
});

/* ======================================
   搜索
   ====================================== */
function matchText(text, q) {
    if (!text) return false;
    text = text.toLowerCase();
    if (!wholeWord) return text.includes(q);
    /* 全词匹配：用单词边界正则，对特殊字符转义 */
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(?:^|[\\s,;/()\\[\\]|&^~!<>+\\-=])" + escaped + "(?:$|[\\s,;/()\\[\\]|&^~!<>+\\-=])", "i");
    /* 也匹配字段本身就是关键词（完全相等） */
    return re.test(text) || text === q;
}
function searchDB(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return ASM_DATABASE.filter(item => {
        /* 对 name 做精确拆分匹配：如 "MOV / MOVZX" 拆成独立名称 */
        const names = item.name.toLowerCase().split(/\s*\/\s*/);
        if (wholeWord) {
            if (names.some(n => n === q)) return true;
        } else {
            if (names.some(n => n.includes(q))) return true;
        }
        /* aliases 做精确匹配 */
        if (item.aliases) {
            if (wholeWord) {
                if (item.aliases.some(a => a.toLowerCase() === q)) return true;
            } else {
                if (item.aliases.some(a => a.toLowerCase().includes(q))) return true;
            }
        }
        if (matchText(item.fullname, q)) return true;
        if (matchText(item.desc, q)) return true;
        if (matchText(item.category, q)) return true;
        if (item.detail && matchText(item.detail.replace(/<[^>]*>/g,""), q)) return true;
        return false;
    });
}

function showCategoryResults(cat) {
    const items = ASM_DATABASE.filter(i => i.category === cat);
    const label = CATEGORY_LABELS[cat] || cat;
    resultsHeader.innerHTML = `<span class="rh-label">${label}</span><span class="rh-count">${items.length} 条</span>`;
    renderResults(items);
    showPage(resultsPage);
    searchInput.value = "";
    searchCount.textContent = items.length;
    searchKbd.style.display = "none";
}

function doSearch(q) {
    if (!q.trim()) { goHome(); return; }
    const items = searchDB(q);
    resultsHeader.innerHTML = `<span class="rh-label">搜索 "<em>${escHtml(q)}</em>"</span><span class="rh-count">${items.length} 条结果</span>`;
    renderResults(items);
    showPage(resultsPage);
    searchCount.textContent = items.length;
    searchKbd.style.display = "none";
}

/* 双搜索框同步 */
heroSearch.addEventListener("input", () => {
    searchInput.value = heroSearch.value;
    debounceSearch();
});
searchInput.addEventListener("input", () => {
    heroSearch.value = searchInput.value;
    debounceSearch();
});
let _st;
function debounceSearch() {
    clearTimeout(_st);
    _st = setTimeout(() => doSearch(searchInput.value), 180);
}

/* 快捷键 / 和 Alt+W */
document.addEventListener("keydown", e => {
    if (e.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) {
        e.preventDefault();
        searchInput.focus();
    }
    if (e.altKey && (e.key === "w" || e.key === "W")) {
        e.preventDefault();
        toggleWholeWord();
    }
    if (e.key === "Escape") {
        if (document.activeElement === searchInput || document.activeElement === heroSearch) {
            document.activeElement.blur();
        }
    }
});

/* ======================================
   渲染结果卡片
   ====================================== */
function renderResults(items) {
    if (!items.length) {
        resultsList.innerHTML = `<div class="no-result"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#bbb" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><p>没有找到匹配的指令</p></div>`;
        return;
    }
    resultsList.innerHTML = items.map(renderCard).join("");
    /* 展开/折叠 */
    resultsList.querySelectorAll(".card-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".inst-card");
            card.classList.toggle("expanded");
            btn.textContent = card.classList.contains("expanded") ? "收起详情" : "展开详情";
        });
    });
}

function renderCard(item) {
    const catLabel = CATEGORY_LABELS[item.category] || item.category;
    /* 标志位 */
    let flagsHtml = "";
    if (item.flags && item.flags.length) {
        flagsHtml = `<div class="card-flags">${item.flags.map(f => {
            const cls = f.state === "modified" ? "flag-mod" : f.state === "undefined" ? "flag-undef" : "flag-unch";
            return `<span class="flag-badge ${cls}" title="${f.state}">${f.name}</span>`;
        }).join("")}</div>`;
    }
    /* 操作码 */
    let opcHtml = "";
    if (item.opcodes && item.opcodes.length) {
        opcHtml = `<table class="opc-table"><thead><tr><th>形式</th><th>操作码</th></tr></thead><tbody>${item.opcodes.map(o => `<tr><td><code>${escHtml(o.form)}</code></td><td><code>${escHtml(o.bytes)}</code></td></tr>`).join("")}</tbody></table>`;
    }
    /* 详情 */
    let detailBlock = "";
    if (item.detail || opcHtml || flagsHtml) {
        detailBlock = `<div class="card-detail">${item.detail || ""}${flagsHtml}${opcHtml}</div>`;
    }
    return `<div class="inst-card">
        <div class="card-head">
            <div class="card-title-row">
                <span class="card-name">${escHtml(item.name)}</span>
                <span class="card-cat">${catLabel}</span>
            </div>
            <div class="card-full">${escHtml(item.fullname || "")}</div>
        </div>
        <div class="card-syntax">${item.syntax}</div>
        <div class="card-desc">${item.desc}</div>
        ${detailBlock}
        ${detailBlock ? `<button class="card-toggle">展开详情</button>` : ""}
    </div>`;
}

/* ======================================
   位运算计算器
   ====================================== */
let currentOp  = "and";
let currentBits = 32;

function initCalc() {
    renderTruthTables();
    compute();
}

/* 运算按钮 */
calcOps.addEventListener("click", e => {
    const btn = e.target.closest(".calc-op");
    if (!btn) return;
    calcOps.querySelectorAll(".calc-op").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentOp = btn.dataset.op;
    const unary = (currentOp === "not" || currentOp === "neg");
    calcBRow.style.display = unary ? "none" : "";
    compute();
});

/* 位宽按钮 */
calcWidth.addEventListener("click", e => {
    const btn = e.target.closest(".calc-op");
    if (!btn) return;
    calcWidth.querySelectorAll(".calc-op").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentBits = parseInt(btn.dataset.width);
    compute();
});

/* 输入变化 */
calcA.addEventListener("input", compute);
calcB.addEventListener("input", compute);

/* 数值解析 */
function parseNum(s) {
    s = s.trim().replace(/_/g,"");
    if (!s) return 0n;
    const neg = s.startsWith("-");
    if (neg) s = s.slice(1);
    let v;
    if (/^0x/i.test(s))      v = BigInt("0x"+s.slice(2));
    else if (/^0b/i.test(s)) v = BigInt("0b"+s.slice(2));
    else if (/^0o/i.test(s)) v = BigInt("0o"+s.slice(2));
    else v = BigInt(s);
    return neg ? -v : v;
}

function maskBits(v, bits) {
    const m = (1n << BigInt(bits)) - 1n;
    return v & m;
}

function toSigned(v, bits) {
    const b = BigInt(bits);
    const m = (1n << b) - 1n;
    v = v & m;
    if (v >= (1n << (b - 1n))) v -= (1n << b);
    return v;
}

/* 计算核心 */
function compute() {
    let a, b;
    try { a = parseNum(calcA.value); } catch { showCalcError("操作数 A 格式错误"); return; }
    try { b = parseNum(calcB.value); } catch { showCalcError("操作数 B 格式错误"); return; }
    const bits = currentBits;
    const mask = (1n << BigInt(bits)) - 1n;
    a = a & mask;
    b = b & mask;

    let result;
    const op = currentOp;
    switch (op) {
        case "and": result = a & b; break;
        case "or":  result = a | b; break;
        case "xor": result = a ^ b; break;
        case "not": result = (~a) & mask; break;
        case "neg": result = (mask + 1n - a) & mask; break;
        case "shl": result = (a << (b & 0x3Fn)) & mask; break;
        case "shr": result = a >> (b & 0x3Fn); break;
        case "sar": {
            const sv = toSigned(a, bits);
            const shift = Number(b & 0x3Fn);
            result = maskBits(sv >> BigInt(shift), bits);
            break;
        }
        case "rol": {
            const s = Number(b) % bits;
            result = ((a << BigInt(s)) | (a >> BigInt(bits - s))) & mask;
            break;
        }
        case "ror": {
            const s = Number(b) % bits;
            result = ((a >> BigInt(s)) | (a << BigInt(bits - s))) & mask;
            break;
        }
        default: result = 0n;
    }
    result = result & mask;

    /* 标志位计算 */
    const zf = result === 0n ? 1 : 0;
    const sf = Number((result >> BigInt(bits - 1)) & 1n);
    const pf = popcount8(Number(result & 0xFFn)) % 2 === 0 ? 1 : 0;

    /* CF (简化) */
    let cf = 0;
    if (op === "shl" || op === "shr" || op === "sar" || op === "rol" || op === "ror") {
        if (op === "shl") {
            const s = b & 0x3Fn;
            if (s > 0n) cf = Number((a >> (BigInt(bits) - s)) & 1n);
        } else if (op === "shr" || op === "sar") {
            const s = b & 0x3Fn;
            if (s > 0n) cf = Number((a >> (s - 1n)) & 1n);
        }
    }
    if (op === "neg") cf = a !== 0n ? 1 : 0;

    /* OF (简化) */
    let of = 0;
    if (op === "neg") of = a === (1n << BigInt(bits - 1)) ? 1 : 0;

    const signedVal = toSigned(result, bits);

    /* 操作表达式 */
    const opSymbols = {and:"&",or:"|",xor:"^",not:"~",neg:"-",shl:"<<",shr:">>",sar:">>>",rol:"ROL",ror:"ROR"};
    let exprHtml;
    const isUnary = (op === "not" || op === "neg");
    if (isUnary) {
        exprHtml = `<code>${opSymbols[op]} ${fmtHex(a,bits)}</code>`;
    } else {
        exprHtml = `<code>${fmtHex(a,bits)} ${opSymbols[op]} ${fmtHex(b,bits)}</code>`;
    }

    calcResult.innerHTML = `
        <div class="cr-expr">${exprHtml}</div>
        <div class="cr-grid">
            <div class="cr-item"><span class="cr-label">十六进制</span><code class="cr-val">${fmtHex(result,bits)}</code></div>
            <div class="cr-item"><span class="cr-label">二进制</span><code class="cr-val">${fmtBin(result,bits)}</code></div>
            <div class="cr-item"><span class="cr-label">十进制 (无符号)</span><code class="cr-val">${result.toString()}</code></div>
            <div class="cr-item"><span class="cr-label">十进制 (有符号)</span><code class="cr-val">${signedVal.toString()}</code></div>
        </div>
        <div class="cr-flags">
            <span class="flag-badge ${zf?"flag-mod":"flag-unch"}" title="Zero Flag">ZF=${zf}</span>
            <span class="flag-badge ${sf?"flag-mod":"flag-unch"}" title="Sign Flag">SF=${sf}</span>
            <span class="flag-badge ${cf?"flag-mod":"flag-unch"}" title="Carry Flag">CF=${cf}</span>
            <span class="flag-badge ${of?"flag-mod":"flag-unch"}" title="Overflow Flag">OF=${of}</span>
            <span class="flag-badge ${pf?"flag-mod":"flag-unch"}" title="Parity Flag">PF=${pf}</span>
        </div>`;
}

function showCalcError(msg) {
    calcResult.innerHTML = `<div class="cr-error">${escHtml(msg)}</div>`;
}

function fmtHex(v,bits) {
    const digits = bits / 4;
    return "0x" + v.toString(16).toUpperCase().padStart(digits,"0");
}
function fmtBin(v,bits) {
    let s = v.toString(2).padStart(bits,"0");
    return s.replace(/(.{4})/g,"$1 ").trim();
}
function popcount8(n) { let c=0; while(n){c+=n&1;n>>=1;} return c; }

/* ---------- 真值表 ---------- */
function renderTruthTables() {
    truthGrid.innerHTML = BITWISE_TRUTH_TABLES.map(t => {
        const isUnary = t.unary;
        let rows;
        if (isUnary) {
            rows = t.table.map(r => `<tr><td>${r.a}</td><td class="tt-result">${r.r}</td></tr>`).join("");
            return `<div class="tt-card"><div class="tt-name">${escHtml(t.name)}</div><div class="tt-desc">${escHtml(t.desc)}</div><table class="tt-table"><thead><tr><th>A</th><th>结果</th></tr></thead><tbody>${rows}</tbody></table></div>`;
        }
        rows = t.table.map(r => `<tr><td>${r.a}</td><td>${r.b}</td><td class="tt-result">${r.r}</td></tr>`).join("");
        return `<div class="tt-card"><div class="tt-name">${escHtml(t.name)}</div><div class="tt-desc">${escHtml(t.desc)}</div><table class="tt-table"><thead><tr><th>A</th><th>B</th><th>结果</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }).join("");
}

/* ======================================
   调用约定页
   ====================================== */
function renderCallingPage() {
    const rows = (conv) => {
        const fields = [
            ["整数/指针参数","params_int"],
            ["浮点参数","params_float"],
            ["返回值","return_val"],
            ["栈传参顺序","stack_order"],
            ["栈清理","stack_cleanup"],
            ["被调用者保存","callee_saved"],
            ["调用者保存","caller_saved"],
            ["栈对齐","stack_align"],
            ["Red Zone","red_zone"],
        ];
        if (conv.shadow_space) fields.push(["Shadow Space","shadow_space"]);
        fields.push(["备注","notes"]);
        return fields.filter(([,k])=> conv[k]).map(([label,key]) =>
            `<tr><td class="cc-field">${label}</td><td>${highlightRegs(escHtml(conv[key]))}</td></tr>`
        ).join("");
    };
    callingContent.innerHTML = CALLING_CONVENTIONS.map(c =>
        `<div class="cc-card">
            <div class="cc-head">
                <span class="cc-name">${escHtml(c.name)}</span>
                <span class="cc-sub">${escHtml(c.subtitle)}</span>
            </div>
            <table class="cc-table"><tbody>${rows(c)}</tbody></table>
        </div>`
    ).join("");
}

/* 高亮寄存器名 */
function highlightRegs(s) {
    return s.replace(/\b(RAX|RBX|RCX|RDX|RSI|RDI|RBP|RSP|R8|R9|R10|R11|R12|R13|R14|R15|EAX|EBX|ECX|EDX|ESI|EDI|EBP|ESP|XMM\d+|ST\(0\))\b/g,
        '<code class="hl-reg">$1</code>');
}

/* ======================================
   工具函数
   ====================================== */
function escHtml(s) {
    if (!s) return "";
    return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

/* ======================================
   初始化
   ====================================== */
goHome();

})();
