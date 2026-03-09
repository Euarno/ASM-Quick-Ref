/* ============================================================
   ASM Quick Ref — 数据库 v2
   包含：汇编指令 / 标志位 / 调用约定 / 位运算真值表
   ============================================================ */

const ASM_DATABASE = [

// ===================== 标志位 (flag) =====================
{
    name:"ZF",fullname:"Zero Flag — 零标志位",category:"flag",
    syntax:'<span class="kw">EFLAGS</span> bit 6',
    desc:"<strong>ZF=1</strong> 运算结果为零；<strong>ZF=0</strong> 结果不为零。",
    detail:`<strong>何时被设置：</strong>
<ul>
<li><code>CMP a,b</code> → a==b 时 ZF=1</li>
<li><code>SUB/ADD/INC/DEC</code> 结果为 0 → ZF=1</li>
<li><code>AND/OR/XOR/TEST</code> 结果为 0 → ZF=1</li>
<li><code>XOR EAX,EAX</code> 结果必为 0 → ZF=1</li>
<li><code>TEST EAX,EAX</code> 若 EAX=0 → ZF=1（最常见判零手法）</li>
</ul>
<strong>关联跳转：</strong> <code>JZ/JE</code>(ZF=1跳)、<code>JNZ/JNE</code>(ZF=0跳)`,
    flags:[],opcodes:[]
},
{
    name:"CF",fullname:"Carry Flag — 进位/借位标志",category:"flag",
    syntax:'<span class="kw">EFLAGS</span> bit 0',
    desc:"<strong>CF=1</strong> 无符号运算产生进位(加法)或借位(减法)。",
    detail:`<strong>设置规则：</strong>
<ul>
<li><strong>加法</strong>：无符号溢出 → CF=1，如 8位 <code>0xFF+0x01=0x100</code></li>
<li><strong>减法/CMP</strong>：被减数 &lt; 减数(无符号) → CF=1，如 <code>CMP 3,5</code> → CF=1</li>
<li><strong>移位</strong>：最后移出的位 → CF</li>
<li><code>CLC</code> 清0, <code>STC</code> 置1, <code>CMC</code> 取反</li>
</ul>
<strong>关联跳转：</strong> <code>JC/JB</code>(CF=1跳，无符号小于)、<code>JNC/JAE</code>(CF=0跳，无符号≥)
<br><strong>CTF：</strong> CF 是无符号比较核心，<code>CMP a,b</code> 后 CF=1 表示 a&lt;b(无符号)。`,
    flags:[],opcodes:[]
},
{
    name:"SF",fullname:"Sign Flag — 符号标志",category:"flag",
    syntax:'<span class="kw">EFLAGS</span> bit 7',
    desc:"<strong>SF</strong> = 运算结果最高位(MSB)。SF=1 表示结果为负(有符号视角)。",
    detail:`<ul>
<li>8位运算 SF=bit7，16位=bit15，32位=bit31，64位=bit63</li>
<li><strong>关联跳转：</strong> <code>JS</code>(SF=1跳)、<code>JNS</code>(SF=0跳)</li>
</ul>`,
    flags:[],opcodes:[]
},
{
    name:"OF",fullname:"Overflow Flag — 溢出标志",category:"flag",
    syntax:'<span class="kw">EFLAGS</span> bit 11',
    desc:"<strong>OF=1</strong> 有符号运算溢出（结果超出有符号数表示范围）。",
    detail:`<ul>
<li>正+正=负 或 负+负=正 → OF=1</li>
<li>正-负=负 或 负-正=正 → OF=1</li>
<li>简判：OF = 最高位进位 XOR 次高位进位</li>
<li>例：8位 <code>0x7F+0x01=0x80(-128)</code> → OF=1</li>
</ul>
<strong>关联跳转：</strong> <code>JO</code>(OF=1跳)、<code>JNO</code>(OF=0跳)、<code>JL</code>(SF≠OF 有符号&lt;)、<code>JGE</code>(SF=OF 有符号≥)
<br><strong>CTF：</strong> OF 是有符号比较关键，CF 是无符号比较关键，不要混淆。`,
    flags:[],opcodes:[]
},
{
    name:"PF",fullname:"Parity Flag — 奇偶标志",category:"flag",
    syntax:'<span class="kw">EFLAGS</span> bit 2',
    desc:"<strong>PF=1</strong> 结果最低字节中 1 的个数为偶数。",
    detail:`<ul>
<li>只检查结果低 8 位中 1 的个数</li>
<li>例：<code>0b00001111</code>(4个1,偶数) → PF=1</li>
<li>浮点比较中 PF=1 表示无序(NaN 参与比较)</li>
</ul>
<strong>关联跳转：</strong> <code>JP/JPE</code>(PF=1)、<code>JNP/JPO</code>(PF=0)`,
    flags:[],opcodes:[]
},
{
    name:"AF",fullname:"Auxiliary Carry Flag — 辅助进位标志",category:"flag",
    syntax:'<span class="kw">EFLAGS</span> bit 4',
    desc:"<strong>AF=1</strong> bit3→bit4 产生进位/借位(BCD调整用)。",
    detail:`<ul><li>主要用于 BCD 指令(DAA/DAS/AAA/AAS)，x86-64 长模式已移除 BCD 指令</li><li>CTF 中极少直接使用</li></ul>`,
    flags:[],opcodes:[]
},
{
    name:"DF",fullname:"Direction Flag — 方向标志",category:"flag",
    syntax:'<span class="kw">EFLAGS</span> bit 10',
    desc:"<strong>DF=0</strong> 串操作地址递增；<strong>DF=1</strong> 递减。",
    detail:`<ul>
<li><code>CLD</code> → DF=0(默认正向)，<code>STD</code> → DF=1</li>
<li>影响 MOVS/CMPS/SCAS/LODS/STOS 等串指令</li>
<li><strong>CTF：</strong> shellcode/ROP 中通常需先 <code>CLD</code></li>
</ul>`,
    flags:[],opcodes:[]
},

// ===================== 数据传送 (data) =====================
{
    name:"MOV",fullname:"Move — 数据传送",category:"data",
    syntax:'<span class="kw">MOV</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← src</span>',
    desc:"将源操作数复制到目的操作数。最基本、最常用的指令。",
    detail:`<ul>
<li>不影响任何标志位</li>
<li>不能 MOV 内存→内存（需借助寄存器中转）</li>
<li>64位模式 <code>MOV EAX,imm32</code> 自动零扩展到 RAX</li>
<li><code>MOV EAX,0</code> 与 <code>XOR EAX,EAX</code> 功能相同，后者更短(2字节 vs 5字节)</li>
</ul>`,
    flags:[],
    opcodes:[
        {form:"MOV r/m8, r8",bytes:"88 /r"},
        {form:"MOV r/m32, r32",bytes:"89 /r"},
        {form:"MOV r32, r/m32",bytes:"8B /r"},
        {form:"MOV r/m32, imm32",bytes:"C7 /0 id"},
        {form:"MOV r64, imm64",bytes:"REX.W+B8+rd io"}
    ]
},
{
    name:"MOVZX",fullname:"Move with Zero-Extend — 零扩展传送",category:"data",
    syntax:'<span class="kw">MOVZX</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← ZeroExtend(src)</span>',
    desc:"将较小源操作数零扩展后送入较大目的寄存器。高位填 0。",
    detail:`<ul><li>不影响标志位</li><li>例：<code>MOVZX EAX,AL</code> 将 8 位零扩展到 32 位</li></ul>`,
    flags:[],
    opcodes:[{form:"MOVZX r32,r/m8",bytes:"0F B6 /r"},{form:"MOVZX r32,r/m16",bytes:"0F B7 /r"}]
},
{
    name:"MOVSX / MOVSXD",fullname:"Move with Sign-Extend — 符号扩展传送",category:"data",
    aliases:["MOVSXD"],
    syntax:'<span class="kw">MOVSX</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← SignExtend(src)</span>',
    desc:"符号扩展传送。负数高位填 1，正数填 0。<code>MOVSXD</code> 用于 32→64 位。",
    detail:`<ul><li>不影响标志位</li><li>例：<code>MOVSX EAX,0xFF</code> → EAX=0xFFFFFFFF (-1)</li></ul>`,
    flags:[],
    opcodes:[{form:"MOVSX r32,r/m8",bytes:"0F BE /r"},{form:"MOVSX r32,r/m16",bytes:"0F BF /r"},{form:"MOVSXD r64,r/m32",bytes:"REX.W+63 /r"}]
},
{
    name:"LEA",fullname:"Load Effective Address — 取有效地址",category:"data",
    syntax:'<span class="kw">LEA</span> <span class="reg">dest</span>, <span class="reg">[addr]</span> <span class="cmt">; dest ← 地址值（不访问内存）</span>',
    desc:"计算地址表达式并存入寄存器，<strong>不访问内存</strong>。常被编译器用于快速算术。",
    detail:`<ul>
<li><strong>不影响任何标志位</strong>（与 ADD 的关键区别）</li>
<li><code>LEA EAX,[RBX+RCX*4+8]</code> → EAX = RBX+RCX×4+8</li>
<li><code>LEA RAX,[RAX+RAX*2]</code> → RAX = RAX×3</li>
<li><code>LEA RAX,[RIP+offset]</code> → 64位 PIC 取全局地址</li>
</ul>`,
    flags:[],
    opcodes:[{form:"LEA r32,m",bytes:"8D /r"},{form:"LEA r64,m",bytes:"REX.W+8D /r"}]
},
{
    name:"XCHG",fullname:"Exchange — 交换",category:"data",
    syntax:'<span class="kw">XCHG</span> <span class="reg">op1</span>, <span class="reg">op2</span> <span class="cmt">; op1 ↔ op2</span>',
    desc:"交换两个操作数的值。涉及内存时隐含 LOCK（原子操作）。",
    detail:`<ul><li>不影响标志位</li><li><code>XCHG EAX,EAX</code> 编码 <code>90</code> 即 NOP</li></ul>`,
    flags:[],
    opcodes:[{form:"XCHG EAX,r32",bytes:"90+rd"},{form:"XCHG r/m32,r32",bytes:"87 /r"}]
},
{
    name:"CMOVcc",fullname:"Conditional Move — 条件传送",category:"data",
    aliases:["CMOVE","CMOVNE","CMOVZ","CMOVNZ","CMOVG","CMOVL","CMOVA","CMOVB","CMOVGE","CMOVLE","CMOVAE","CMOVBE"],
    syntax:'<span class="kw">CMOVcc</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; 条件满足则 dest ← src</span>',
    desc:"条件满足时执行 MOV，否则不动。用于避免分支，提高流水线效率。",
    detail:`<strong>常用变体：</strong>
<ul>
<li><code>CMOVE/CMOVZ</code> — ZF=1</li>
<li><code>CMOVNE/CMOVNZ</code> — ZF=0</li>
<li><code>CMOVG/CMOVNLE</code> — ZF=0 且 SF=OF (有符号>)</li>
<li><code>CMOVL/CMOVNGE</code> — SF≠OF (有符号<)</li>
<li><code>CMOVA/CMOVNBE</code> — CF=0 且 ZF=0 (无符号>)</li>
<li><code>CMOVB/CMOVNAE</code> — CF=1 (无符号<)</li>
</ul>不影响标志位。`,
    flags:[],
    opcodes:[{form:"CMOVE r32,r/m32",bytes:"0F 44 /r"},{form:"CMOVNE r32,r/m32",bytes:"0F 45 /r"},{form:"CMOVG r32,r/m32",bytes:"0F 4F /r"},{form:"CMOVL r32,r/m32",bytes:"0F 4C /r"}]
},

// ===================== 算术运算 (arithmetic) =====================
{
    name:"ADD",fullname:"Add — 加法",category:"arithmetic",
    syntax:'<span class="kw">ADD</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← dest + src</span>',
    desc:"将源加到目的操作数。",
    detail:`<ul>
<li>CF=1：无符号溢出</li><li>OF=1：有符号溢出</li><li>ZF=1：结果为 0</li><li>SF=结果最高位</li>
</ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"ADD AL,imm8",bytes:"04 ib"},{form:"ADD EAX,imm32",bytes:"05 id"},{form:"ADD r/m32,imm8",bytes:"83 /0 ib"},{form:"ADD r/m32,r32",bytes:"01 /r"},{form:"ADD r32,r/m32",bytes:"03 /r"}]
},
{
    name:"SUB",fullname:"Subtract — 减法",category:"arithmetic",
    syntax:'<span class="kw">SUB</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← dest - src</span>',
    desc:"从目的操作数减去源操作数。",
    detail:`<ul><li>CF=1：无符号借位(dest&lt;src)</li><li>ZF=1：dest==src</li><li><code>SUB EAX,EAX</code> 等价清零</li></ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"SUB AL,imm8",bytes:"2C ib"},{form:"SUB EAX,imm32",bytes:"2D id"},{form:"SUB r/m32,r32",bytes:"29 /r"},{form:"SUB r32,r/m32",bytes:"2B /r"}]
},
{
    name:"CMP",fullname:"Compare — 比较",category:"arithmetic",
    syntax:'<span class="kw">CMP</span> <span class="reg">op1</span>, <span class="reg">op2</span> <span class="cmt">; 计算 op1-op2 只设标志位</span>',
    desc:"执行 op1-op2 但<strong>不保存结果</strong>，只设标志位。通常紧跟条件跳转。",
    detail:`<strong>CMP 后标志位含义：</strong>
<ul>
<li>ZF=1 → op1 == op2</li>
<li>CF=1 → op1 &lt; op2（无符号）</li>
<li>CF=0 且 ZF=0 → op1 > op2（无符号）</li>
<li>SF≠OF → op1 &lt; op2（有符号）</li>
<li>SF=OF 且 ZF=0 → op1 > op2（有符号）</li>
</ul>
<strong>常见搭配：</strong> <code>CMP EAX,0</code>+<code>JE</code>、<code>CMP EAX,EBX</code>+<code>JG</code>(有符号>)/<code>JA</code>(无符号>)`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"CMP AL,imm8",bytes:"3C ib"},{form:"CMP EAX,imm32",bytes:"3D id"},{form:"CMP r/m32,r32",bytes:"39 /r"},{form:"CMP r32,r/m32",bytes:"3B /r"}]
},
{
    name:"INC",fullname:"Increment — 加一",category:"arithmetic",
    syntax:'<span class="kw">INC</span> <span class="reg">dest</span> <span class="cmt">; dest ← dest+1</span>',
    desc:"加 1。注意<strong>不影响 CF</strong>（与 ADD dest,1 的区别）。",
    detail:`<ul><li>影响 OF,SF,ZF,AF,PF 但 <strong>CF 不变</strong></li><li>64位模式无单字节 INC r32(被 REX 占用)</li></ul>`,
    flags:[{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"},{name:"CF",state:"unchanged"}],
    opcodes:[{form:"INC r/m8",bytes:"FE /0"},{form:"INC r/m32",bytes:"FF /0"}]
},
{
    name:"DEC",fullname:"Decrement — 减一",category:"arithmetic",
    syntax:'<span class="kw">DEC</span> <span class="reg">dest</span> <span class="cmt">; dest ← dest-1</span>',
    desc:"减 1。<strong>不影响 CF</strong>。",
    detail:`<ul><li>影响 OF,SF,ZF,AF,PF 但 CF 不变</li></ul>`,
    flags:[{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"},{name:"CF",state:"unchanged"}],
    opcodes:[{form:"DEC r/m8",bytes:"FE /1"},{form:"DEC r/m32",bytes:"FF /1"}]
},
{
    name:"NEG",fullname:"Negate — 取补码",category:"arithmetic",
    syntax:'<span class="kw">NEG</span> <span class="reg">dest</span> <span class="cmt">; dest ← 0-dest</span>',
    desc:"二进制补码取反(所有位取反+1)。CF=1 当且仅当原值≠0。",
    detail:`<ul><li>CF = (原值≠0)?1:0</li><li>NEG 最小负数(如 -128) 值不变且 OF=1</li></ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"NEG r/m8",bytes:"F6 /3"},{form:"NEG r/m32",bytes:"F7 /3"}]
},
{
    name:"MUL",fullname:"Unsigned Multiply — 无符号乘法",category:"arithmetic",
    syntax:'<span class="kw">MUL</span> <span class="reg">src</span> <span class="cmt">; 隐式被乘数 AL/AX/EAX/RAX</span>',
    desc:"无符号乘法，结果宽度翻倍。",
    detail:`<ul>
<li>8位: AX ← AL×src</li><li>32位: EDX:EAX ← EAX×src</li><li>64位: RDX:RAX ← RAX×src</li>
<li>CF=OF=1 若高半不为 0</li></ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"undefined"},{name:"ZF",state:"undefined"}],
    opcodes:[{form:"MUL r/m8",bytes:"F6 /4"},{form:"MUL r/m32",bytes:"F7 /4"}]
},
{
    name:"IMUL",fullname:"Signed Multiply — 有符号乘法",category:"arithmetic",
    syntax:'<span class="kw">IMUL</span> <span class="reg">src</span> / <span class="kw">IMUL</span> <span class="reg">d</span>,<span class="reg">s</span> / <span class="kw">IMUL</span> <span class="reg">d</span>,<span class="reg">s</span>,<span class="reg">imm</span>',
    desc:"有符号乘法。支持单/双/三操作数形式。",
    detail:`<ul>
<li>单操作数：同 MUL 但有符号</li>
<li>双操作数：<code>IMUL r32,r/m32</code> → r32 ← r32×r/m32(截断)</li>
<li>三操作数：<code>IMUL r32,r/m32,imm</code> → r32 ← r/m32×imm</li>
<li>CF=OF=1 若有符号溢出(被截断)</li></ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"undefined"},{name:"ZF",state:"undefined"}],
    opcodes:[{form:"IMUL r/m32",bytes:"F7 /5"},{form:"IMUL r32,r/m32",bytes:"0F AF /r"},{form:"IMUL r32,r/m32,imm8",bytes:"6B /r ib"}]
},
{
    name:"DIV",fullname:"Unsigned Divide — 无符号除法",category:"arithmetic",
    syntax:'<span class="kw">DIV</span> <span class="reg">src</span> <span class="cmt">; 隐式被除数</span>',
    desc:"无符号除法。被除数在 AX/DX:AX/EDX:EAX/RDX:RAX 中。",
    detail:`<ul>
<li>32位: EAX←EDX:EAX/src, EDX←余数</li>
<li>除数=0 或商溢出 → #DE 异常</li>
<li>无符号除法前通常 <code>XOR EDX,EDX</code></li>
<li>所有标志位未定义</li></ul>`,
    flags:[{name:"CF",state:"undefined"},{name:"OF",state:"undefined"},{name:"SF",state:"undefined"},{name:"ZF",state:"undefined"}],
    opcodes:[{form:"DIV r/m8",bytes:"F6 /6"},{form:"DIV r/m32",bytes:"F7 /6"}]
},
{
    name:"IDIV",fullname:"Signed Divide — 有符号除法",category:"arithmetic",
    syntax:'<span class="kw">IDIV</span> <span class="reg">src</span>',
    desc:"有符号除法。结果向零截断。",
    detail:`<ul><li>有符号除法前用 <code>CDQ</code>(32位)/<code>CQO</code>(64位) 符号扩展被除数</li><li>所有标志位未定义</li></ul>`,
    flags:[{name:"CF",state:"undefined"},{name:"OF",state:"undefined"},{name:"SF",state:"undefined"},{name:"ZF",state:"undefined"}],
    opcodes:[{form:"IDIV r/m8",bytes:"F6 /7"},{form:"IDIV r/m32",bytes:"F7 /7"}]
},
{
    name:"ADC",fullname:"Add with Carry — 带进位加法",category:"arithmetic",
    syntax:'<span class="kw">ADC</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← dest+src+CF</span>',
    desc:"加法并加上 CF。用于多精度(大数)加法。",
    detail:``,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"ADC r/m32,r32",bytes:"11 /r"},{form:"ADC r32,r/m32",bytes:"13 /r"}]
},
{
    name:"SBB",fullname:"Subtract with Borrow — 带借位减法",category:"arithmetic",
    syntax:'<span class="kw">SBB</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← dest-src-CF</span>',
    desc:"减法并减去 CF(借位)。用于多精度减法。",
    detail:`<strong>CTF技巧：</strong><code>SBB EAX,EAX</code> → 若 CF=0 结果=0，CF=1 结果=-1(0xFFFFFFFF)，无分支条件赋值。`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"SBB r/m32,r32",bytes:"19 /r"},{form:"SBB r32,r/m32",bytes:"1B /r"}]
},
{
    name:"CDQ / CQO / CBW / CWDE / CDQE",fullname:"Sign-Extend Conversions — 符号扩展",category:"arithmetic",
    aliases:["CDQ","CQO","CBW","CWDE","CDQE","CWD"],
    syntax:'<span class="kw">CDQ</span> <span class="cmt">; EDX:EAX ← SignExtend(EAX)</span>',
    desc:"将累加器符号扩展到更大寄存器/寄存器对。常在有符号除法前使用。",
    detail:`<ul>
<li><code>CBW</code>: AL→AX, <code>CWDE</code>: AX→EAX, <code>CDQE</code>: EAX→RAX</li>
<li><code>CWD</code>: AX→DX:AX, <code>CDQ</code>: EAX→EDX:EAX, <code>CQO</code>: RAX→RDX:RAX</li>
<li>不影响标志位</li></ul>`,
    flags:[],
    opcodes:[{form:"CBW",bytes:"66 98"},{form:"CWDE",bytes:"98"},{form:"CDQ",bytes:"99"},{form:"CQO",bytes:"REX.W+99"}]
},

// ===================== 逻辑/位运算 (logic) =====================
{
    name:"AND",fullname:"Bitwise AND — 按位与",category:"logic",
    syntax:'<span class="kw">AND</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← dest &amp; src</span>',
    desc:"逐位 AND：<strong>两位都为 1 结果才为 1</strong>。",
    detail:`<strong>单比特真值表：</strong> 0&amp;0=0, 0&amp;1=0, 1&amp;0=0, <strong>1&amp;1=1</strong>
<ul>
<li><strong>掩码提取</strong>：<code>AND EAX,0x0F</code> 取低4位</li>
<li><strong>对齐</strong>：<code>AND RSP,~0xF</code> 16字节对齐</li>
<li><strong>奇偶</strong>：<code>AND EAX,1</code> → 0=偶,1=奇</li>
<li><strong>清位</strong>：<code>AND EAX,~(1&lt;&lt;n)</code> 清第n位</li>
</ul>
CF=0, OF=0(固定清零)，SF/ZF/PF 据结果设，AF 未定义。`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"AND AL,imm8",bytes:"24 ib"},{form:"AND EAX,imm32",bytes:"25 id"},{form:"AND r/m32,r32",bytes:"21 /r"},{form:"AND r32,r/m32",bytes:"23 /r"}]
},
{
    name:"OR",fullname:"Bitwise OR — 按位或",category:"logic",
    syntax:'<span class="kw">OR</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← dest | src</span>',
    desc:"逐位 OR：<strong>只要有一位为 1 结果就为 1</strong>。",
    detail:`<strong>单比特真值表：</strong> <strong>0|0=0</strong>, 0|1=1, 1|0=1, 1|1=1
<ul>
<li><strong>置位</strong>：<code>OR EAX,(1&lt;&lt;n)</code> 设第n位为1</li>
<li><strong>判零</strong>：<code>OR EAX,EAX</code> 设 ZF(等价 TEST EAX,EAX)</li>
</ul>
CF=0, OF=0(固定清零)。`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"OR AL,imm8",bytes:"0C ib"},{form:"OR EAX,imm32",bytes:"0D id"},{form:"OR r/m32,r32",bytes:"09 /r"},{form:"OR r32,r/m32",bytes:"0B /r"}]
},
{
    name:"XOR",fullname:"Bitwise XOR — 按位异或",category:"logic",
    syntax:'<span class="kw">XOR</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; dest ← dest ^ src</span>',
    desc:"逐位异或：<strong>两位不同时为 1，相同时为 0</strong>。",
    detail:`<strong>单比特真值表：</strong> 0^0=0, <strong>0^1=1, 1^0=1</strong>, 1^1=0
<br><strong>核心性质(CTF必知)：</strong>
<ul>
<li><strong>自反性</strong>：A^A=0</li>
<li><strong>归零性</strong>：A^0=A</li>
<li><strong>可逆性</strong>：C=A^B → A=C^B, B=C^A</li>
<li><strong>交换律&结合律</strong>：A^B=B^A, (A^B)^C=A^(B^C)</li>
</ul>
<strong>常用技巧：</strong>
<ul>
<li><strong>清零</strong>：<code>XOR EAX,EAX</code> (编码 31 C0，仅2字节)</li>
<li><strong>加密</strong>：<code>XOR byte,key</code> (CTF中最常见对称加密)</li>
<li><strong>交换</strong>：<code>XOR A,B; XOR B,A; XOR A,B</code></li>
<li><strong>翻转位</strong>：<code>XOR EAX,(1&lt;&lt;n)</code></li>
</ul>
CF=0, OF=0(固定清零)。<br><strong>CTF：</strong>XOR加密可逆，知道密文+明文即可恢复密钥。`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"XOR AL,imm8",bytes:"34 ib"},{form:"XOR EAX,imm32",bytes:"35 id"},{form:"XOR r/m32,r32",bytes:"31 /r"},{form:"XOR r32,r/m32",bytes:"33 /r"}]
},
{
    name:"NOT",fullname:"Bitwise NOT — 按位取反",category:"logic",
    syntax:'<span class="kw">NOT</span> <span class="reg">dest</span> <span class="cmt">; dest ← ~dest</span>',
    desc:"每一位取反：0→1, 1→0（一的补码）。",
    detail:`<ul>
<li><strong>不影响任何标志位</strong>（与 AND/OR/XOR 不同！）</li>
<li>等价 <code>XOR dest,0xFFFFFFFF</code> 但 XOR 版会改标志位</li>
<li>NOT+1 = NEG (二的补码 = 一的补码+1)</li>
</ul>`,
    flags:[],
    opcodes:[{form:"NOT r/m8",bytes:"F6 /2"},{form:"NOT r/m32",bytes:"F7 /2"}]
},
{
    name:"TEST",fullname:"Logical Compare — 逻辑测试",category:"logic",
    syntax:'<span class="kw">TEST</span> <span class="reg">op1</span>, <span class="reg">op2</span> <span class="cmt">; 计算 op1 &amp; op2 只设标志位</span>',
    desc:"执行 AND 但<strong>不保存结果</strong>，只设标志位。类似 CMP 之于 SUB。",
    detail:`<strong>常用搭配：</strong>
<ul>
<li><code>TEST EAX,EAX</code> — EAX==0 则 ZF=1（最常见判零）</li>
<li><code>TEST AL,1</code> — 判奇偶(ZF=1→偶)</li>
<li><code>TEST EAX,(1&lt;&lt;n)</code> — 测第n位</li>
</ul>
CF=0, OF=0(固定清零)。`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"TEST AL,imm8",bytes:"A8 ib"},{form:"TEST EAX,imm32",bytes:"A9 id"},{form:"TEST r/m32,r32",bytes:"85 /r"}]
},
{
    name:"BT / BTS / BTR / BTC",fullname:"Bit Test — 位测试",category:"logic",
    aliases:["BT","BTS","BTR","BTC"],
    syntax:'<span class="kw">BT</span> <span class="reg">op</span>, <span class="reg">bit</span> <span class="cmt">; CF ← op的第bit位</span>',
    desc:"BT 测试指定位→CF。BTS 测试并置1，BTR 测试并清0，BTC 测试并翻转。",
    detail:``,
    flags:[{name:"CF",state:"modified"}],
    opcodes:[{form:"BT r/m32,r32",bytes:"0F A3 /r"},{form:"BT r/m32,imm8",bytes:"0F BA /4 ib"}]
},
{
    name:"BSF / BSR",fullname:"Bit Scan — 位扫描",category:"logic",
    aliases:["BSF","BSR"],
    syntax:'<span class="kw">BSF</span> <span class="reg">dest</span>, <span class="reg">src</span> <span class="cmt">; 从低位扫描第一个1</span>',
    desc:"BSF 从 bit0 向高位扫，BSR 从最高位向低位扫，找到第一个 1 的位索引。",
    detail:`<ul><li>src=0 → ZF=1,dest未定义</li><li>src≠0 → ZF=0,dest=该位索引</li></ul>`,
    flags:[{name:"ZF",state:"modified"}],
    opcodes:[{form:"BSF r32,r/m32",bytes:"0F BC /r"},{form:"BSR r32,r/m32",bytes:"0F BD /r"}]
},

// ===================== 移位操作 (shift) =====================
{
    name:"SHL / SAL",fullname:"Shift Left — 逻辑/算术左移",category:"shift",
    aliases:["SAL"],
    syntax:'<span class="kw">SHL</span> <span class="reg">dest</span>, <span class="reg">count</span> <span class="cmt">; dest &lt;&lt; count，低位补0</span>',
    desc:"所有位左移 count 位，低位补 0。CF=最后移出的位。SHL 与 SAL 完全相同。",
    detail:`<ul>
<li>左移1位 = ×2</li>
<li>count 被 AND 0x1F(32位)/0x3F(64位) 截断</li>
<li>CF = 最后移出的位</li>
</ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"SHL r/m32,1",bytes:"D1 /4"},{form:"SHL r/m32,CL",bytes:"D3 /4"},{form:"SHL r/m32,imm8",bytes:"C1 /4 ib"}]
},
{
    name:"SHR",fullname:"Shift Right (Logical) — 逻辑右移",category:"shift",
    syntax:'<span class="kw">SHR</span> <span class="reg">dest</span>, <span class="reg">count</span> <span class="cmt">; 无符号右移，高位补0</span>',
    desc:"逻辑右移，高位补 0。用于无符号除以 2 的幂。",
    detail:`<ul>
<li>右移1位 = 无符号÷2</li>
<li>高位补 <strong>0</strong></li>
<li>CF = 最后移出的位</li>
<li>SHR vs SAR：SHR 补0(无符号)，SAR 补符号位(有符号)</li>
</ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"SHR r/m32,1",bytes:"D1 /5"},{form:"SHR r/m32,CL",bytes:"D3 /5"},{form:"SHR r/m32,imm8",bytes:"C1 /5 ib"}]
},
{
    name:"SAR",fullname:"Shift Arithmetic Right — 算术右移",category:"shift",
    syntax:'<span class="kw">SAR</span> <span class="reg">dest</span>, <span class="reg">count</span> <span class="cmt">; 有符号右移，高位补符号位</span>',
    desc:"算术右移，高位用<strong>原符号位填充</strong>。用于有符号除以 2 的幂。",
    detail:`<ul>
<li>负数右移仍为负数</li>
<li>例：8位 SAR 0xF0,1 → 0xF8 (-16→-8)</li>
<li>有符号÷2向负无穷取整</li>
</ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"SAR r/m32,1",bytes:"D1 /7"},{form:"SAR r/m32,CL",bytes:"D3 /7"},{form:"SAR r/m32,imm8",bytes:"C1 /7 ib"}]
},
{
    name:"ROL",fullname:"Rotate Left — 循环左移",category:"shift",
    syntax:'<span class="kw">ROL</span> <span class="reg">dest</span>, <span class="reg">count</span>',
    desc:"循环左移，最高位移出后进入最低位。CF=最后移出位。",
    detail:`<ul><li>位不丢失，从一端出另一端入</li></ul>`,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"}],
    opcodes:[{form:"ROL r/m32,1",bytes:"D1 /0"},{form:"ROL r/m32,CL",bytes:"D3 /0"},{form:"ROL r/m32,imm8",bytes:"C1 /0 ib"}]
},
{
    name:"ROR",fullname:"Rotate Right — 循环右移",category:"shift",
    syntax:'<span class="kw">ROR</span> <span class="reg">dest</span>, <span class="reg">count</span>',
    desc:"循环右移，最低位移出后进入最高位。CF=最后移出位。",
    detail:``,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"}],
    opcodes:[{form:"ROR r/m32,1",bytes:"D1 /1"},{form:"ROR r/m32,CL",bytes:"D3 /1"},{form:"ROR r/m32,imm8",bytes:"C1 /1 ib"}]
},
{
    name:"RCL / RCR",fullname:"Rotate through Carry — 带进位循环",category:"shift",
    aliases:["RCL","RCR"],
    syntax:'<span class="kw">RCL</span> <span class="reg">dest</span>, <span class="reg">count</span>',
    desc:"RCL/RCR 连同 CF 一起循环移位(n+1位参与循环)。",
    detail:``,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"}],
    opcodes:[{form:"RCL r/m32,1",bytes:"D1 /2"},{form:"RCR r/m32,1",bytes:"D1 /3"}]
},
{
    name:"SHLD / SHRD",fullname:"Double Precision Shift — 双精度移位",category:"shift",
    aliases:["SHLD","SHRD"],
    syntax:'<span class="kw">SHLD</span> <span class="reg">dest</span>, <span class="reg">src</span>, <span class="reg">count</span>',
    desc:"SHLD 将 dest 左移 count，空位由 src 高位填充。SHRD 反方向。",
    detail:``,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"PF",state:"modified"},{name:"AF",state:"undefined"}],
    opcodes:[{form:"SHLD r/m32,r32,imm8",bytes:"0F A4 /r ib"},{form:"SHRD r/m32,r32,imm8",bytes:"0F AC /r ib"}]
},

// ===================== 跳转指令 (jump) =====================
{
    name:"JMP",fullname:"Unconditional Jump — 无条件跳转",category:"jump",
    syntax:'<span class="kw">JMP</span> <span class="reg">target</span>',
    desc:"无条件跳转，不检查标志位。",
    detail:`<ul>
<li>短跳(short) <code>EB rel8</code> 2字节，偏移±128</li>
<li>近跳(near) <code>E9 rel32</code> 5字节</li>
<li>间接跳 <code>JMP r/m64</code> <code>FF /4</code></li>
</ul>`,
    flags:[],
    opcodes:[{form:"JMP rel8",bytes:"EB cb"},{form:"JMP rel32",bytes:"E9 cd"},{form:"JMP r/m64",bytes:"FF /4"}]
},
{
    name:"JZ / JE",fullname:"Jump if Zero/Equal",category:"jump",aliases:["JE"],
    syntax:'<span class="kw">JZ</span> <span class="reg">target</span> <span class="cmt">; if ZF=1 then jump</span>',
    desc:"ZF=1 时跳转。JZ 与 JE 是同一条指令。",
    detail:`<strong>跳转条件：ZF=1</strong>
<ul>
<li><code>CMP a,b</code> 后 a==b → 跳转</li>
<li><code>TEST EAX,EAX</code> 后 EAX==0 → 跳转</li>
<li><code>DEC ECX</code> 后 ECX==0 → 跳转</li>
</ul>`,
    flags:[],opcodes:[{form:"JZ rel8",bytes:"74 cb"},{form:"JZ rel32",bytes:"0F 84 cd"}]
},
{
    name:"JNZ / JNE",fullname:"Jump if Not Zero/Not Equal",category:"jump",aliases:["JNE"],
    syntax:'<span class="kw">JNZ</span> <span class="reg">target</span> <span class="cmt">; if ZF=0 then jump</span>',
    desc:"ZF=0 时跳转。",
    detail:`<strong>跳转条件：ZF=0</strong>
<ul><li>CMP a,b 后 a≠b → 跳转</li><li>TEST EAX,EAX 后 EAX≠0 → 跳转</li></ul>`,
    flags:[],opcodes:[{form:"JNZ rel8",bytes:"75 cb"},{form:"JNZ rel32",bytes:"0F 85 cd"}]
},
{
    name:"JG / JNLE",fullname:"Jump if Greater (signed)",category:"jump",aliases:["JNLE"],
    syntax:'<span class="kw">JG</span> <span class="reg">target</span> <span class="cmt">; if ZF=0 AND SF=OF</span>',
    desc:"有符号大于时跳转。",
    detail:`<strong>条件：ZF=0 且 SF=OF</strong><br>助记：<strong>G</strong>reater=有符号大于`,
    flags:[],opcodes:[{form:"JG rel8",bytes:"7F cb"},{form:"JG rel32",bytes:"0F 8F cd"}]
},
{
    name:"JGE / JNL",fullname:"Jump if Greater or Equal (signed)",category:"jump",aliases:["JNL"],
    syntax:'<span class="kw">JGE</span> <span class="reg">target</span> <span class="cmt">; if SF=OF</span>',
    desc:"有符号大于等于时跳转。",detail:`<strong>条件：SF=OF</strong>`,
    flags:[],opcodes:[{form:"JGE rel8",bytes:"7D cb"},{form:"JGE rel32",bytes:"0F 8D cd"}]
},
{
    name:"JL / JNGE",fullname:"Jump if Less (signed)",category:"jump",aliases:["JNGE"],
    syntax:'<span class="kw">JL</span> <span class="reg">target</span> <span class="cmt">; if SF!=OF</span>',
    desc:"有符号小于时跳转。",detail:`<strong>条件：SF≠OF</strong><br>助记：<strong>L</strong>ess=有符号小于`,
    flags:[],opcodes:[{form:"JL rel8",bytes:"7C cb"},{form:"JL rel32",bytes:"0F 8C cd"}]
},
{
    name:"JLE / JNG",fullname:"Jump if Less or Equal (signed)",category:"jump",aliases:["JNG"],
    syntax:'<span class="kw">JLE</span> <span class="reg">target</span> <span class="cmt">; if ZF=1 OR SF!=OF</span>',
    desc:"有符号小于等于时跳转。",detail:`<strong>条件：ZF=1 或 SF≠OF</strong>`,
    flags:[],opcodes:[{form:"JLE rel8",bytes:"7E cb"},{form:"JLE rel32",bytes:"0F 8E cd"}]
},
{
    name:"JA / JNBE",fullname:"Jump if Above (unsigned)",category:"jump",aliases:["JNBE"],
    syntax:'<span class="kw">JA</span> <span class="reg">target</span> <span class="cmt">; if CF=0 AND ZF=0</span>',
    desc:"无符号大于时跳转。",
    detail:`<strong>条件：CF=0 且 ZF=0</strong><br>助记：<strong>A</strong>bove=无符号大于<br><strong>有符号用 G/L，无符号用 A/B</strong>`,
    flags:[],opcodes:[{form:"JA rel8",bytes:"77 cb"},{form:"JA rel32",bytes:"0F 87 cd"}]
},
{
    name:"JAE / JNB / JNC",fullname:"Jump if Above or Equal (unsigned)",category:"jump",aliases:["JNB","JNC"],
    syntax:'<span class="kw">JAE</span> <span class="reg">target</span> <span class="cmt">; if CF=0</span>',
    desc:"无符号大于等于 / 无进位时跳转。",detail:`<strong>条件：CF=0</strong>`,
    flags:[],opcodes:[{form:"JAE rel8",bytes:"73 cb"},{form:"JAE rel32",bytes:"0F 83 cd"}]
},
{
    name:"JB / JNAE / JC",fullname:"Jump if Below (unsigned)",category:"jump",aliases:["JNAE","JC"],
    syntax:'<span class="kw">JB</span> <span class="reg">target</span> <span class="cmt">; if CF=1</span>',
    desc:"无符号小于 / 有进位时跳转。",detail:`<strong>条件：CF=1</strong>`,
    flags:[],opcodes:[{form:"JB rel8",bytes:"72 cb"},{form:"JB rel32",bytes:"0F 82 cd"}]
},
{
    name:"JBE / JNA",fullname:"Jump if Below or Equal (unsigned)",category:"jump",aliases:["JNA"],
    syntax:'<span class="kw">JBE</span> <span class="reg">target</span> <span class="cmt">; if CF=1 OR ZF=1</span>',
    desc:"无符号小于等于时跳转。",detail:`<strong>条件：CF=1 或 ZF=1</strong>`,
    flags:[],opcodes:[{form:"JBE rel8",bytes:"76 cb"},{form:"JBE rel32",bytes:"0F 86 cd"}]
},
{
    name:"JS",fullname:"Jump if Sign",category:"jump",
    syntax:'<span class="kw">JS</span> <span class="reg">target</span> <span class="cmt">; if SF=1</span>',
    desc:"结果为负时跳转。",detail:`<strong>条件：SF=1</strong>`,
    flags:[],opcodes:[{form:"JS rel8",bytes:"78 cb"}]
},
{
    name:"JNS",fullname:"Jump if Not Sign",category:"jump",
    syntax:'<span class="kw">JNS</span> <span class="reg">target</span> <span class="cmt">; if SF=0</span>',
    desc:"结果非负时跳转。",detail:`<strong>条件：SF=0</strong>`,
    flags:[],opcodes:[{form:"JNS rel8",bytes:"79 cb"}]
},
{
    name:"JO",fullname:"Jump if Overflow",category:"jump",
    syntax:'<span class="kw">JO</span> <span class="reg">target</span> <span class="cmt">; if OF=1</span>',
    desc:"溢出时跳转。",detail:``,flags:[],opcodes:[{form:"JO rel8",bytes:"70 cb"}]
},
{
    name:"JNO",fullname:"Jump if Not Overflow",category:"jump",
    syntax:'<span class="kw">JNO</span> <span class="reg">target</span> <span class="cmt">; if OF=0</span>',
    desc:"未溢出时跳转。",detail:``,flags:[],opcodes:[{form:"JNO rel8",bytes:"71 cb"}]
},
{
    name:"JP / JPE",fullname:"Jump if Parity Even",category:"jump",aliases:["JPE"],
    syntax:'<span class="kw">JP</span> <span class="reg">target</span> <span class="cmt">; if PF=1</span>',
    desc:"偶校验时跳转。",detail:`浮点比较后 PF=1 表示 NaN(无序)。`,
    flags:[],opcodes:[{form:"JP rel8",bytes:"7A cb"}]
},
{
    name:"JNP / JPO",fullname:"Jump if Parity Odd",category:"jump",aliases:["JPO"],
    syntax:'<span class="kw">JNP</span> <span class="reg">target</span> <span class="cmt">; if PF=0</span>',
    desc:"奇校验时跳转。",detail:``,flags:[],opcodes:[{form:"JNP rel8",bytes:"7B cb"}]
},
{
    name:"JECXZ / JRCXZ",fullname:"Jump if ECX/RCX is Zero",category:"jump",aliases:["JCXZ","JRCXZ"],
    syntax:'<span class="kw">JECXZ</span> <span class="reg">target</span> <span class="cmt">; if ECX=0</span>',
    desc:"计数器为零则跳转（不检查标志位）。只支持短跳。",detail:``,
    flags:[],opcodes:[{form:"JECXZ rel8",bytes:"E3 cb"}]
},
{
    name:"LOOP / LOOPE / LOOPNE",fullname:"Loop",category:"jump",
    aliases:["LOOPE","LOOPZ","LOOPNE","LOOPNZ"],
    syntax:'<span class="kw">LOOP</span> <span class="reg">target</span> <span class="cmt">; ECX--; if ECX!=0 jump</span>',
    desc:"ECX/RCX 减 1，不为 0 则跳转。LOOPE 增加 ZF=1 条件，LOOPNE 增加 ZF=0 条件。",
    detail:`<ul><li>不影响标志位（内部 DEC 不设 flags）</li><li>只支持短跳</li></ul>`,
    flags:[],opcodes:[{form:"LOOP rel8",bytes:"E2 cb"},{form:"LOOPE rel8",bytes:"E1 cb"},{form:"LOOPNE rel8",bytes:"E0 cb"}]
},

// ===================== 栈/函数 (stack) =====================
{
    name:"PUSH",fullname:"Push — 压栈",category:"stack",
    syntax:'<span class="kw">PUSH</span> <span class="reg">src</span> <span class="cmt">; RSP-=8; [RSP]←src</span>',
    desc:"压栈。64位模式总是操作 64 位(RSP-=8)。",
    detail:`<ul><li>可 PUSH 寄存器/内存/立即数</li><li>不影响标志位</li></ul>`,
    flags:[],opcodes:[{form:"PUSH r64",bytes:"50+rd"},{form:"PUSH r/m64",bytes:"FF /6"},{form:"PUSH imm8",bytes:"6A ib"},{form:"PUSH imm32",bytes:"68 id"}]
},
{
    name:"POP",fullname:"Pop — 弹栈",category:"stack",
    syntax:'<span class="kw">POP</span> <span class="reg">dest</span> <span class="cmt">; dest←[RSP]; RSP+=8</span>',
    desc:"弹栈。64位模式总是操作 64 位(RSP+=8)。",
    detail:``,flags:[],opcodes:[{form:"POP r64",bytes:"58+rd"},{form:"POP r/m64",bytes:"8F /0"}]
},
{
    name:"CALL",fullname:"Call — 函数调用",category:"stack",
    syntax:'<span class="kw">CALL</span> <span class="reg">target</span> <span class="cmt">; PUSH RIP(next); JMP target</span>',
    desc:"压入返回地址后跳转到目标，用于函数调用。",
    detail:`<ul>
<li>等价 PUSH返回地址 + JMP target</li>
<li>近调用 <code>E8 cd</code>，间接调用 <code>FF /2</code></li>
<li><strong>CTF：</strong>ROP 中更多利用 RET 而非 CALL</li>
</ul>`,
    flags:[],opcodes:[{form:"CALL rel32",bytes:"E8 cd"},{form:"CALL r/m64",bytes:"FF /2"}]
},
{
    name:"RET",fullname:"Return — 函数返回",category:"stack",
    syntax:'<span class="kw">RET</span> <span class="cmt">; RIP ← POP()</span>',
    desc:"弹出返回地址并跳回。等价 POP RIP。",
    detail:`<ul>
<li><code>RET imm16</code>：返回后额外 RSP+=imm16(清理参数)</li>
<li><strong>CTF：</strong>ROP 核心——劫持栈上返回地址让 RET 跳到 gadget 链</li>
</ul>`,
    flags:[],opcodes:[{form:"RET",bytes:"C3"},{form:"RET imm16",bytes:"C2 iw"}]
},
{
    name:"LEAVE",fullname:"Destroy Stack Frame — 销毁栈帧",category:"stack",
    syntax:'<span class="kw">LEAVE</span> <span class="cmt">; RSP←RBP; POP RBP</span>',
    desc:"等价 MOV RSP,RBP + POP RBP。销毁栈帧。",
    detail:`<ul><li>编码仅 1 字节 <code>C9</code></li></ul>`,
    flags:[],opcodes:[{form:"LEAVE",bytes:"C9"}]
},
{
    name:"ENTER",fullname:"Create Stack Frame — 建立栈帧",category:"stack",
    syntax:'<span class="kw">ENTER</span> <span class="reg">size</span>, <span class="reg">level</span>',
    desc:"建栈帧。等价 PUSH RBP; MOV RBP,RSP; SUB RSP,size。实际编译器很少使用。",
    detail:``,flags:[],opcodes:[{form:"ENTER imm16,imm8",bytes:"C8 iw ib"}]
},

// ===================== 串操作 (string) =====================
{
    name:"MOVSB / MOVSW / MOVSD / MOVSQ",fullname:"Move String — 串传送",category:"string",
    aliases:["MOVSB","MOVSW","MOVSD","MOVSQ"],
    syntax:'<span class="kw">MOVSB</span> <span class="cmt">; [RDI]←[RSI]; 更新RSI,RDI</span>',
    desc:"从 RSI→RDI 复制数据。配合 REP 实现 memcpy。",
    detail:`<ul>
<li>B/W/D/Q = 1/2/4/8 字节</li>
<li>DF=0:RSI/RDI递增; DF=1:递减</li>
<li><code>REP MOVSB</code> = memcpy(RDI,RSI,RCX)</li>
</ul>`,
    flags:[],opcodes:[{form:"MOVSB",bytes:"A4"},{form:"MOVSD",bytes:"A5"},{form:"MOVSQ",bytes:"REX.W+A5"}]
},
{
    name:"STOSB / STOSW / STOSD / STOSQ",fullname:"Store String — 串存储",category:"string",
    aliases:["STOSB","STOSW","STOSD","STOSQ"],
    syntax:'<span class="kw">STOSB</span> <span class="cmt">; [RDI]←AL; 更新RDI</span>',
    desc:"将 AL/AX/EAX/RAX 存入 RDI 处。REP STOSB = memset。",
    detail:``,flags:[],opcodes:[{form:"STOSB",bytes:"AA"},{form:"STOSD",bytes:"AB"}]
},
{
    name:"LODSB / LODSW / LODSD / LODSQ",fullname:"Load String — 串加载",category:"string",
    aliases:["LODSB","LODSW","LODSD","LODSQ"],
    syntax:'<span class="kw">LODSB</span> <span class="cmt">; AL←[RSI]; 更新RSI</span>',
    desc:"从 RSI 加载到累加器。",detail:``,flags:[],
    opcodes:[{form:"LODSB",bytes:"AC"},{form:"LODSD",bytes:"AD"}]
},
{
    name:"SCASB / SCASW / SCASD / SCASQ",fullname:"Scan String — 串扫描",category:"string",
    aliases:["SCASB","SCASW","SCASD","SCASQ"],
    syntax:'<span class="kw">SCASB</span> <span class="cmt">; CMP AL,[RDI]; 更新RDI</span>',
    desc:"比较累加器与 [RDI]。REPNE SCASB 常用于实现 strlen。",
    detail:``,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"SCASB",bytes:"AE"},{form:"SCASD",bytes:"AF"}]
},
{
    name:"CMPSB / CMPSW / CMPSD / CMPSQ",fullname:"Compare Strings — 串比较",category:"string",
    aliases:["CMPSB","CMPSW","CMPSD","CMPSQ"],
    syntax:'<span class="kw">CMPSB</span> <span class="cmt">; CMP [RSI],[RDI]; 更新RSI,RDI</span>',
    desc:"比较 [RSI] 与 [RDI]。REPE CMPSB = memcmp。",
    detail:``,
    flags:[{name:"CF",state:"modified"},{name:"OF",state:"modified"},{name:"SF",state:"modified"},{name:"ZF",state:"modified"},{name:"AF",state:"modified"},{name:"PF",state:"modified"}],
    opcodes:[{form:"CMPSB",bytes:"A6"},{form:"CMPSD",bytes:"A7"}]
},

// ===================== 控制/系统 (control) =====================
{
    name:"NOP",fullname:"No Operation — 空操作",category:"control",
    syntax:'<span class="kw">NOP</span>',
    desc:"空操作，编码 0x90（实际是 XCHG EAX,EAX）。",
    detail:`<ul><li><strong>CTF：</strong>NOP sled (0x90滑梯) 在 shellcode 前放大量 NOP 增大命中率</li></ul>`,
    flags:[],opcodes:[{form:"NOP",bytes:"90"},{form:"NOP r/m (multi-byte)",bytes:"0F 1F /0"}]
},
{
    name:"INT",fullname:"Software Interrupt — 软中断",category:"control",
    syntax:'<span class="kw">INT</span> <span class="reg">n</span>',
    desc:"触发第 n 号软中断。",
    detail:`<ul>
<li><code>INT 3</code>：断点，1字节 <code>CC</code></li>
<li><code>INT 0x80</code>：Linux 32位系统调用(EAX=号,EBX/ECX/EDX传参)</li>
<li>64位用 SYSCALL 代替</li>
</ul>`,
    flags:[],opcodes:[{form:"INT 3",bytes:"CC"},{form:"INT imm8",bytes:"CD ib"}]
},
{
    name:"SYSCALL",fullname:"System Call — 64位系统调用",category:"control",
    syntax:'<span class="kw">SYSCALL</span>',
    desc:"x86-64 快速系统调用。",
    detail:`<strong>Linux x86-64 ABI：</strong>
<ul>
<li>RAX=系统调用号</li>
<li>参数：RDI, RSI, RDX, R10, R8, R9</li>
<li>返回值：RAX</li>
<li>破坏 RCX, R11</li>
<li>常用号：0=read, 1=write, 59=execve, 60=exit</li>
</ul>`,
    flags:[],opcodes:[{form:"SYSCALL",bytes:"0F 05"}]
},
{
    name:"CLC / STC / CMC",fullname:"CF 操作",category:"control",aliases:["CLC","STC","CMC"],
    syntax:'<span class="kw">CLC</span> <span class="cmt">; CF←0</span>',
    desc:"CLC 清CF, STC 置CF, CMC 反转CF。",
    detail:``,flags:[{name:"CF",state:"modified"}],
    opcodes:[{form:"CLC",bytes:"F8"},{form:"STC",bytes:"F9"},{form:"CMC",bytes:"F5"}]
},
{
    name:"CLD / STD",fullname:"DF 操作",category:"control",aliases:["CLD","STD"],
    syntax:'<span class="kw">CLD</span> <span class="cmt">; DF←0</span>',
    desc:"CLD 清DF(串正向), STD 置DF(串反向)。",
    detail:`<strong>CTF：</strong>shellcode 中先 CLD 确保方向正确。`,
    flags:[],opcodes:[{form:"CLD",bytes:"FC"},{form:"STD",bytes:"FD"}]
},
{
    name:"SETcc",fullname:"Set Byte on Condition",category:"control",
    aliases:["SETE","SETNE","SETZ","SETNZ","SETG","SETGE","SETL","SETLE","SETA","SETAE","SETB","SETBE"],
    syntax:'<span class="kw">SETcc</span> <span class="reg">r/m8</span> <span class="cmt">; 条件满足设1,否则0</span>',
    desc:"条件满足则目标字节=1, 否则=0。",
    detail:`常见：SETE(ZF=1), SETNE(ZF=0), SETG(有符号>), SETL(有符号<), SETA(无符号>), SETB(无符号<)`,
    flags:[],opcodes:[{form:"SETE r/m8",bytes:"0F 94 /r"},{form:"SETNE r/m8",bytes:"0F 95 /r"},{form:"SETG r/m8",bytes:"0F 9F /r"},{form:"SETL r/m8",bytes:"0F 9C /r"}]
},
{
    name:"REP / REPE / REPNE",fullname:"Repeat Prefix — 重复前缀",category:"control",
    aliases:["REP","REPE","REPZ","REPNE","REPNZ"],
    syntax:'<span class="kw">REP</span> <span class="kw">MOVSB</span>',
    desc:"串操作重复前缀。REP 重复 RCX 次。REPE 加 ZF=1 条件。REPNE 加 ZF=0 条件。",
    detail:``,flags:[],opcodes:[{form:"REP",bytes:"F3"},{form:"REPNE",bytes:"F2"}]
},
{
    name:"PUSHF / POPF",fullname:"Push/Pop Flags",category:"control",aliases:["PUSHFQ","POPFQ"],
    syntax:'<span class="kw">PUSHFQ</span> <span class="cmt">; PUSH RFLAGS</span>',
    desc:"标志寄存器入栈/出栈。",detail:``,flags:[],
    opcodes:[{form:"PUSHFQ",bytes:"9C"},{form:"POPFQ",bytes:"9D"}]
},
{
    name:"CPUID",fullname:"CPU Identification",category:"control",
    syntax:'<span class="kw">CPUID</span>',
    desc:"查询 CPU 信息。EAX 输入功能号，结果在 EAX/EBX/ECX/EDX。",
    detail:``,flags:[],opcodes:[{form:"CPUID",bytes:"0F A2"}]
},
{
    name:"RDTSC",fullname:"Read Time-Stamp Counter",category:"control",
    syntax:'<span class="kw">RDTSC</span> <span class="cmt">; EDX:EAX ← TSC</span>',
    desc:"读时间戳计数器(64位)到 EDX:EAX。",
    detail:`<strong>CTF：</strong>反调试技术常用 RDTSC 测时间差检测调试器。`,
    flags:[],opcodes:[{form:"RDTSC",bytes:"0F 31"}]
},
{
    name:"HLT",fullname:"Halt — 停机",category:"control",
    syntax:'<span class="kw">HLT</span>',
    desc:"停止执行直到中断。特权指令(Ring 0)，用户态执行触发 #GP。",
    detail:``,flags:[],opcodes:[{form:"HLT",bytes:"F4"}]
},

]; // END ASM_DATABASE

// ===================== 调用约定 =====================
const CALLING_CONVENTIONS = [
{
    name: "System V AMD64 ABI",
    subtitle: "Linux / macOS / FreeBSD x86-64 默认",
    params_int: "RDI, RSI, RDX, RCX, R8, R9（依次传前6个整数/指针参数）",
    params_float: "XMM0 ~ XMM7（前8个浮点参数）",
    return_val: "RAX（整数/指针），RDX:RAX（128位），XMM0（浮点）",
    stack_order: "从右到左压栈（第7个参数起）",
    stack_cleanup: "调用者清理（Caller cleans）",
    callee_saved: "RBX, RBP, R12, R13, R14, R15（被调用者必须保留）",
    caller_saved: "RAX, RCX, RDX, RSI, RDI, R8-R11, XMM0-XMM15（调用者自行保存）",
    stack_align: "CALL 前 RSP 必须 16 字节对齐",
    red_zone: "RSP 以下 128 字节为 Red Zone（叶函数可使用，不会被信号/中断破坏）",
    notes: "Linux Pwn 中最常用的调用约定。构造 ROP 链时注意按 RDI→RSI→RDX 顺序设置参数。"
},
{
    name: "Microsoft x64",
    subtitle: "Windows x86-64 默认",
    params_int: "RCX, RDX, R8, R9（前4个整数/指针参数）",
    params_float: "XMM0, XMM1, XMM2, XMM3（前4个浮点参数）",
    return_val: "RAX（整数/指针），XMM0（浮点）",
    stack_order: "从右到左压栈（第5个参数起）",
    stack_cleanup: "调用者清理（Caller cleans）",
    callee_saved: "RBX, RBP, RDI, RSI, R12-R15, XMM6-XMM15",
    caller_saved: "RAX, RCX, RDX, R8-R11, XMM0-XMM5",
    stack_align: "CALL 前 RSP 必须 16 字节对齐",
    red_zone: "无 Red Zone",
    shadow_space: "调用者必须在栈上预留 32 字节 Shadow Space（即使参数<4个）",
    notes: "Windows 逆向中最常见。注意 Shadow Space 和只用4个寄存器传参（与 SysV 的6个不同）。"
},
{
    name: "cdecl",
    subtitle: "C Declaration — 32位 Linux/Windows C 默认",
    params_int: "全部通过栈传递",
    params_float: "通过栈传递（或 x87 FPU 栈）",
    return_val: "EAX（整数），EDX:EAX（64位），ST(0)（浮点）",
    stack_order: "从右到左压栈",
    stack_cleanup: "调用者清理（Caller cleans）— 因此支持变参函数(printf等)",
    callee_saved: "EBX, ESI, EDI, EBP",
    caller_saved: "EAX, ECX, EDX",
    stack_align: "无强制要求（但 GCC 通常对齐到 16 字节）",
    red_zone: "无",
    notes: "32位 CTF Pwn 最常见。参数从右到左压栈，RET 后调用者 ADD ESP,n 清理。"
},
{
    name: "stdcall",
    subtitle: "Windows 32位 API 默认 (WINAPI)",
    params_int: "全部通过栈传递",
    params_float: "通过栈传递",
    return_val: "EAX",
    stack_order: "从右到左压栈",
    stack_cleanup: "被调用者清理（Callee cleans）— 用 RET n 指令",
    callee_saved: "EBX, ESI, EDI, EBP",
    caller_saved: "EAX, ECX, EDX",
    stack_align: "无强制要求",
    red_zone: "无",
    notes: "Windows API (如 MessageBoxA) 使用。函数用 RET 8 等清理栈，不支持变参。"
},
{
    name: "fastcall (Microsoft)",
    subtitle: "Windows 32位快速调用",
    params_int: "ECX, EDX（前2个参数），其余通过栈",
    params_float: "通过栈传递",
    return_val: "EAX",
    stack_order: "从右到左压栈（第3个参数起）",
    stack_cleanup: "被调用者清理",
    callee_saved: "EBX, ESI, EDI, EBP",
    caller_saved: "EAX, ECX, EDX",
    stack_align: "无强制要求",
    red_zone: "无",
    notes: "通过寄存器传前2个参数以提高速度。有时在逆向时通过 __fastcall 修饰符识别。"
},
{
    name: "thiscall",
    subtitle: "C++ 成员函数 (MSVC 32位)",
    params_int: "ECX = this 指针，其余通过栈从右到左",
    params_float: "通过栈传递",
    return_val: "EAX",
    stack_order: "从右到左压栈",
    stack_cleanup: "被调用者清理",
    callee_saved: "EBX, ESI, EDI, EBP",
    caller_saved: "EAX, ECX, EDX",
    stack_align: "无强制要求",
    red_zone: "无",
    notes: "MSVC C++ 默认。GCC 32位的 thiscall 将 this 作为第一个栈参数（等同 cdecl）。"
},
{
    name: "Linux 32-bit syscall (int 0x80)",
    subtitle: "Linux 32位系统调用约定",
    params_int: "EAX=系统调用号, EBX, ECX, EDX, ESI, EDI, EBP（依次6个参数）",
    params_float: "N/A",
    return_val: "EAX（返回值，负数表示错误，-errno）",
    stack_order: "N/A（全用寄存器）",
    stack_cleanup: "N/A",
    callee_saved: "除 EAX 外所有寄存器由内核保留",
    caller_saved: "EAX",
    stack_align: "无要求",
    red_zone: "无",
    notes: "用 INT 0x80 触发。32位 shellcode 的基础。注意与用户态 cdecl 不同，参数全在寄存器中。"
},
{
    name: "Linux 64-bit syscall",
    subtitle: "Linux x86-64 系统调用约定",
    params_int: "RAX=系统调用号, RDI, RSI, RDX, R10, R8, R9（依次6个参数）",
    params_float: "N/A",
    return_val: "RAX（返回值，负数表示 -errno）",
    stack_order: "N/A（全用寄存器）",
    stack_cleanup: "N/A",
    callee_saved: "除 RAX, RCX, R11 外所有寄存器",
    caller_saved: "RAX, RCX, R11",
    stack_align: "无要求",
    red_zone: "无（内核态）",
    notes: "用 SYSCALL 指令触发。注意第4个参数是 R10 而非 RCX（与用户态 SysV 不同！SYSCALL 会破坏 RCX）。"
}
];

// ===================== 位运算真值表 =====================
const BITWISE_TRUTH_TABLES = [
    {name:"AND (&)",symbol:"&",desc:"两位都为1时才为1。掩码提取/清位。",table:[{a:0,b:0,r:0},{a:0,b:1,r:0},{a:1,b:0,r:0},{a:1,b:1,r:1}]},
    {name:"OR (|)",symbol:"|",desc:"有一位为1就为1。置位。",table:[{a:0,b:0,r:0},{a:0,b:1,r:1},{a:1,b:0,r:1},{a:1,b:1,r:1}]},
    {name:"XOR (^)",symbol:"^",desc:"不同为1,相同为0。自反: A^A=0, A^0=A。CTF加密核心！",table:[{a:0,b:0,r:0},{a:0,b:1,r:1},{a:1,b:0,r:1},{a:1,b:1,r:0}]},
    {name:"NOT (~)",symbol:"~",desc:"每位取反：0→1, 1→0。",table:[{a:0,r:1},{a:1,r:0}],unary:true},
    {name:"NAND",symbol:"~&",desc:"AND取反。两位都为1时结果为0。万能门。",table:[{a:0,b:0,r:1},{a:0,b:1,r:1},{a:1,b:0,r:1},{a:1,b:1,r:0}]},
    {name:"NOR",symbol:"~|",desc:"OR取反。两位都为0时才为1。",table:[{a:0,b:0,r:1},{a:0,b:1,r:0},{a:1,b:0,r:0},{a:1,b:1,r:0}]},
    {name:"XNOR (同或)",symbol:"~^",desc:"XOR取反。相同为1,不同为0。",table:[{a:0,b:0,r:1},{a:0,b:1,r:0},{a:1,b:0,r:0},{a:1,b:1,r:1}]},
];
