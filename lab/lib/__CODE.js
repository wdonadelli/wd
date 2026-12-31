/**
#3 Código Fonte
	O objeto '{__CODE} renderiza uma condificação genérica para o formato HTML, atribuindo-a coloração:
	- A ferramenta pode ser aplicada apenas ao elemento '{textarea}, que pode ser editável ou não (padrão);
	- As regras de destaque (cores) são definidas por meio de um objeto;
	- Cada propriedade do objeto corresponde a uma regra, cujo tipo deve ser também um objeto;
	- A propriedade obrigatória '{main} define a regra principal, aplicada à camada externa do código;
	- A propriedade '{main} não possui regras de abertura e encerramento de escopo e não pode copiar os parâmetros de outras regras;
	- Para as regras definidas com expressão regular, é possível aplicar a i{flag} '{i} para desconsiderar o tamanho da caixa;
	- A ferramenta não tem o objetivo corrigir erros no código fonte, apenas define uma forma de destaque genérico.
#4 Abertura do Escopo
	- As propriedades obrigatórias '{init} ou '{open} são strings ou expressões regulares que definem os elementos que marcam o início do escopo;
	- Na propriedade '{init}, os elementos definidos participam do destaque;
	- Na propriedade '{open}, os elementos definidos não participam do destaque; e
	- A propriedade '{init} é prevalente sobre '{open} quando ambas são informadas;
#4 Encerramento do Escopo
	- As propriedades obrigatórias '{last} ou '{close} são strings ou expressões regulares que definem os elementos que marcam o fim do escopo;
	- Na propriedade '{last}, os elementos definidos participam do destaque;
	- Na propriedade '{close}, os elementos definidos não participam do destaque;
	- A propriedade '{last} é prevalente sobre '{close} quando ambas são informadas; e
	- Na propriedade '{last} há avanço na leitura do código, o que não ocorre com a propriedade '{close};
#4 Destaque do Escopo
	- As propriedades opcionais '{fg} e '{bg} são strings que definem o parâmetro de cores do escopo;
	- A propriedade '{fg} define a cor da fonte; e
	- A propriedade '{bg} define a cor de fundo.
#4 Regras do Escopo
	- Cada escopo pode conter subregras, que serão checads durante sua existência;
	- A propriedade opcional '{rules} é uma lista de nomes que define as regras internas de cada escopo;
	- Os nomes devem correspondem às propriedades do objeto principal;
	- Não é possível utilizar '{main} ou a própria regra como regra interna; e
	- Uma mesma regra pode ser aplicada em diversos escopos e será avaliada na ordem definida na lista.
#4 Copiando Regras
	- É possível criar uma regra copiando os parâmetros de outra regra existente a partir da propriedade '{copy};
	- A propriedade '{copy} é uma string que identifica qual a regra existente a ser copiada;
	- Não é possível copiar a regra '{main} nem se autocopiar;
	- Os parâmetros informados irão se sobrepor aos parâmetros da regra copiada; e
	- Útil para evitar reescrever diversas vezes a mesma regra para aplicá-la em escopos distintos.
#4 Campo Editável
	- A ferramenta não possui o objetivo de ser um editor de código, portanto, não espere bom desempenho ao habilitar a edição;
	- Para habilitar a edição do campo, quando assim permitido, acione a tecla '{Enter} ou dê um duplo clique sobre o campo; e
	- Para desabilitar a edição, acione a tecla '{esc} ou mude o foco do campo.**/
const __CODE = {
	/**. '{string swap(string str)}: Retorna a string transformada em formato HTML (caracteres especiais).**/
	swap: function(str) {
		return str
		.replace(/\&/g, "&amp;")
		.replace(/\</g, "&lt;")
		.replace(/\>/g, "&gt;");
	},
	/**. '{boolean isHTML(string code)}: Retorna verdadeiro se o código tiver características de marcação HTML (tag HTML).**/
	isHTML: function(code) {
		code = code.normalize().replace(/\s+/, " ").trim();
		const html = /\<html(\s.*?|\s*)\>(.*)\<\/html(\s+)?\>$/i;
		return code[0] === "<" && html.test(code);
	},
	/**. '{object encode(string code, object driver, array scope, array html)}: Construtor da estrutura HTML do código:
	|Argumento|Obrigatório|Descrição|
	|'{code}|Sim|Fragmento do código a buscar escopos|
	|'{driver}|Sim|Direcionador interno contendo as regras de escopos|
	|'{scope}|Não|Árvore dos escopos em análise do topo para a raiz|
	|'{html}|Não|Registra os fragmentos renderizados do código (sai de '{code} e entra em '{html})|**/
	encode: function(code, driver, scope, html) {
		scope = Array.isArray(scope) ? scope : ["main"];
		html  = Array.isArray(html)  ? html   : [];
		/*-- localizar a abertura ou o fechamento de escopo mais próximo --*/
		const rule = [scope[0]].concat(driver[scope[0]].rules);
		const next = rule.reduce(function(next,v,i,a) {
			/*-- main não tem escopo --*/
			if (v === "main") return next;
			const rule = driver[v];
			const type = i === 0 ? (rule.last ? "last" : "close") : (rule.init ? "init" : "open");
			/*-- retornar valor atual se o escopo não casar --*/
			if (!rule[type].test(code)) return next;
			const find = code.match(rule[type]);
			const data = {name: v, find: find, type: type, rule: rule};
			/*-- se ainda não definido, retornar o valor encontrado --*/
			if (next === null) return data;
			const near = data.find[1].length < next.find[1].length;
			const long = !near && data.find[1].length === next.find[1].length && data.find[2].length > next.find[2].length;
			/*-- retornar a captura mais próxima ou, se igual, a mais gulosa --*/
			return near ? data : (long ? data : next);
		}, null);
		//console.log(next)
		if (next === null) {
			html.push(this.swap(code));
			html.push(("</span>").repeat(scope.length-1));
			return html;
		}
		if (next.type === "init") {
			html.push(this.swap(next.find[1]));
			html.push(`<span style="color: ${next.rule.fg}; background-color: ${next.rule.bg}">`);
			html.push(this.swap(next.find[2]));
			scope.unshift(next.name);
			code = code.replace(next.find[0], "");
			return this.encode(code, driver, scope, html);
		}
		if (next.type === "open") {
			html.push(this.swap(next.find[0]));
			html.push(`<span style="color: ${next.rule.fg}; background-color: ${next.rule.bg}">`);
			scope.unshift(next.name);
			code = code.replace(next.find[0], "");
			return this.encode(code, driver, scope, html);
		}
		if (next.type === "last") {
			html.push(this.swap(next.find[0]));
			html.push(`</span>`);
			scope.shift();
			code = code.replace(next.find[0], "");
			return this.encode(code, driver, scope, html);
		}
		if (next.type === "close") {
			html.push(this.swap(next.find[1]));
			html.push(`</span>`);
			scope.shift();
			code = code.replace(next.find[1], "");
			return this.encode(code, driver, scope, html);
		}
		return html;
	},
	/**. '{string code(string code, object driver)}: Retorna a string renderizada em código HTML.**/
	code: function(code, driver) {
		const line = `<span class="css-wd-code-line"></span>`;
		const html = this.encode(String(code).normalize(), driver);
		return line + html.join("").split("\n").join("\n" + line);
	},
	/**. '{void render(node textarea, object driver)}: Obtem o valor de '{textarea} e o transfere renderizado para um elemento de fundo.**/
	render: function(textarea, driver) {
		const code = this.code(textarea.value, driver);
		const swap = textarea.parentElement.getElementsByTagName("pre")[0];
		const root = __HTML(swap ? swap : "pre", {innerHTML: code, translate: false, style: "", className: ""});
		if (!swap) textarea.parentElement.appendChild(root);
		return;
	},
	/**. '{regexp atom(any base)}: Adequa o valor recebido para expressão regular destinada a captura de escopos.**/
	atom: function(base) {
		const isRE = typeof base === "object" && base instanceof RegExp;
		const data = isRE ? base.source.replace(/(^\^|\$$)/g, "") : String(base).normalize().replace(/(\W)/g, `\\$1`);
		return new RegExp(`^([\\s\\S]*?)(${data})`, isRE && base.ignoreCase ? "i" : "");
	},
	/**. '{void driver(object rules, string name, object driver)}: Adequa as regras de escopo para um direcionador.**/
	driver: function(rules, name, driver) {
		name = !name ? "main" : name;
		/*-- regra já analisada --*/
		if (name in driver) return;
		/*-- regra não é um objeto --*/
		if (!__Type(rules[name]).object)
			throw new TypeError(`The "${name}" rule must be an object!`);
		/*-- definindo regra do direcionador --*/
		const rule = rules[name];
		driver[name] = Object.create(null);
		driver[name].name = name;
		/*-- copiando regra, exceto autocópia e main, que não pode copiar nem ser copiado --*/
		if (rule.copy && name !== "main" && rule.copy !== "main" && rule.copy !== name) {
			this.driver(rules, rule.copy, driver);
			Object.assign(driver[name], driver[rule.copy]);
		}
		/*-- cores do escopo --*/
		driver[name].fg = rule.fg ? rule.fg : (driver[name].fg ? driver[name].fg : "inherit");
		driver[name].bg = rule.bg ? rule.bg : (driver[name].bg ? driver[name].bg : "inherit");
		/*-- regras internas do escopo, exceto main e autocópia --*/
		const RULES = Array.isArray(rule.rules) ? rule.rules : (Array.isArray(driver[name].rules) ? driver[name].rules : []);
		driver[name].rules = RULES.filter(function(v,i,a) {
			if (v === "main" || name === v || !rules[v]) return false;
			this.driver(rules, v, driver);
			return true;
		}, this);
		/*-- abertura/encerramento do escopo --*/
		if (name === "main") return;
		const INIT = rule.init ? "init" : (rule.open  ? "open"  : (driver[name].init ? "init" : "open"));
		const LAST = rule.last ? "last" : (rule.close ? "close" : (driver[name].last ? "last" : "close"));
		driver[name][INIT] = rule.init || rule.open  ? this.atom(rule[INIT]) : (driver[name].init || driver[name].open  ? driver[name][INIT] : null);
		driver[name][LAST] = rule.last || rule.close ? this.atom(rule[LAST]) : (driver[name].last || driver[name].close ? driver[name][LAST] : null);
		if (!driver[name][INIT] || !driver[name][LAST])
			throw new TypeError(`The "${name}" rule has an error in the scope delimitation!`);
		return;
	},
	/**. '{void attach(node textarea, object rules, boolean editable)}: Prepara o '{textarea} para renderização do código:
	|Argumento|Tipo|Descrição|
	|'{textarea}|Campo de formulário para definir como editor do código|
	|'{rules}|Um objeto contendo as regras dos escopos|
	|'{editable}|Se verdadeiro, será permitida a edição do código via teclado|
	. Se '{editable} for verdadeiro e o foco estiver sobre o editor, a tecla kbd{Esc} permitirá alternar a habilitação da edição do texto possibilitando o uso da tecla kbd{Tab} para manipular o código ou navegar pela página.**/
	attach: function(textarea, rules, editable) {
		if (!(textarea instanceof HTMLTextAreaElement)) return;
		const driver = Object.create(null);
		this.driver(rules, "main", driver);
		const high = {fg: driver.main.fg ? driver.main.fg : "inherit", bg: driver.main.bg ? driver.main.bg : "inherit"};
		const data = {
		  attr:   __HEAP.getAttr(textarea,  "class", "readonly", "spellcheck", "translate", "disabled", "style", "value"),
		  rules: rules,
		  driver: driver,
		  editable: editable === true,
			frame: __HTML("div", {
				className: "css-wd-code",
				translate: false,
				style: `color: ${high.fg}; background-color: ${high.bg}; caret-color: ${high.fg};`
			}),
		};
		__HEAP.attach(textarea, data, this);
		/*-- construir a estrutura do editor --*/
		__HTML(textarea, {
			className:  "",
			readOnly:   true,
			id:         __ID.id(textarea),
			spellcheck: false,
			translate:  false,
			disabled:   false,
			style:      "",
			addEventListener: {keydown: this, input: this, focusout: this, dblclick: this}
		});
		textarea.parentElement.replaceChild(data.frame, textarea);
		data.frame.appendChild(textarea);
		this.render(textarea, data.driver);
		return;
	},
	/**. '{void detach(node textarea)}: Remove o mecanismo de destaque de codificação.**/
	detach: function(textarea) {
		const data = __HEAP.data(textarea, this);
		if (data === null) return;
		__HEAP.resetAttr(data.attr);
		__HTML(textarea, {removeEventListener: {keydown: this, input: this, focusout: this, dblclick: this}});
		data.frame.parentElement.replaceChild(textarea, data.frame);
		data.frame.remove();
		return;
	},
	/**. '{void insertKey(node textarea, string char)}: Adiciona o caractere '{char} na posição atual do seletor no '{textarea}.**/
	insertKey: function(textarea, char) {
		const start = textarea.selectionStart;
    const end   = textarea.selectionEnd;
		/*-- moderno --*/
		if ("setRangeText" in textarea) {
			textarea.setRangeText(char, start, end, "end");
			textarea.selectionStart = textarea.selectionEnd = textarea.selectionStart;
		}
		/*-- antigo --*/
		else {
	    const before = textarea.value.substring(0, start);
	    const after  = textarea.value.substring(end);
	    textarea.value = before + char + after;
  	  textarea.selectionStart = start + char.length;
  	  textarea.selectionEnd   = start + char.length;
		}
	},


	/**. '{void focusout(object ev)}: Manipulador para desabilitar edição do código ao perder o foco.**/
	focusout: function(ev) {
		ev.target.readOnly = true;
		return;
	},
	/**. '{void dblclick(object ev)}: Manipulador para habilitar edição do código por duplo clique.**/
	dblclick: function(ev) {
		const data = __HEAP.data(ev.currentTarget, this);
		if (data !== null && data.editable) {
			ev.preventDefault();
			ev.target.readOnly = false;
			window.getSelection().removeAllRanges();
		}
		return;
	},
	/**. '{void keydown(object ev)}: Manipulador para habilitar e desabilitar a edição do código pelo teclado.**/
	keydown: function(ev) {
		const data = __HEAP.data(ev.currentTarget, this);
		if (data === null || !data.editable) return;
		/*-- desabilitar edição --*/
		if (ev.key === "Escape") {
			ev.target.readOnly = true;
			ev.target.focus();
			return;
		}
		/*-- habilitar edição --*/
		if (ev.key === "Enter" && ev.currentTarget.readOnly) {
			ev.preventDefault();
			ev.target.readOnly = false;
			return;
		}
		/*-- habilitar tab na edição --*/
		if (ev.key === "Tab" && !ev.currentTarget.readOnly) {
			ev.preventDefault();
			if (!ev.shiftKey) {
				this.insertKey(ev.target, "\t");
      		this.render(ev.target, data.driver);
      }
		}
		return;
	},
	/**. '{void input(object ev)}: Manipulador para editar o código.**/
	input: function(ev) {
		const data = __HEAP.data(ev.currentTarget, this);
		return data !== null && data.editable ? this.render(ev.currentTarget, data.driver) : undefined;
	},
	/**. '{void handleEvent(object ev)}: Disparador de manipulação chamado durante os eventos '{input}.**/
	handleEvent: function(ev) {
		return this[ev.type] ? this[ev.type](ev) : undefined;
	},


	//TODO adaptar modelos

	/**. '{object template}: Fornece modelos simplificados (HTML, XML, JS e CSS) de sistemas de capturas**/
	template: function(main) {
		const data = {
			/*-- caracteres --*/
			escape:   {init: "\\", last: /./, fg: "violet", rules: []},
			char:     {init: `'`,  last: `'`, fg: "lime",   rules: ["escape"]},
			str:      {init: `"`,  last: `"`, fg: "lime",   rules: ["escape"]},
			tempStr:  {init: "`",  last: "`", fg: "lime",   rules: ["escape", "codeStr"]},
			codeStr:  {init: "${", last: "}", fg: "violet", rules: ["escape", "char", "str"]},
			/*-- comentários --*/
			flagComm: {init: /(TODO|FIXME|OPTIMIZE|HACK|REVIEW)(?!\w)/, close: /./, fg: "violet", rules: []},
			lineComm: {init: "//",   close: "\n", fg: "darkseagreen", rules: ["flagComm"]},
			cageComm: {init: "/*",   last: "*/",  fg: "darkseagreen", rules: ["flagComm"]},
			xmlComm:  {init: "<!--", last: "-->", fg: "darkseagreen", rules: ["flagComm"]},
			/*-- números --*/
			decNum:   {init: /(\.?\d+|\d+\.\d+)([eE][+-]?\d+)?(?!\w)/, close: /./, fg: "gold", rules: []},
			hexNum:   {init: /0x[a-fA-F0-9]+(?!\w)/, close: /./, fg: "gold", rules: []},
			octNum:   {init: /0o[0-7]+(?!\w)/, close: /./, fg: "gold", rules: []},
			binNum:   {init: /0[bB][01]+(?!\w)/, close: /./, fg: "gold", rules: []},
			bigInt:   {init: /\d+n(?!\w)/, close: /./, fg: "gold", rules: []},
			/*-- javascript --*/
			jsRule:   {init: `"use strict"`, close: /./, fg: "orange", rules: []},
			jsValue:  {init: /(false|null|true|undefined|NaN|Infinity)(?!\w)/, close: /./, fg: "gold", rules: []},
			jsRegex:  {init: /\/[^\*\/](\[(\\\]|[^\]])*\]|\\.|[^/])*\/[gimuy]?/i, close: /./, fg: "gold", rules: []},
			jsName:   {init: /(break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|finally|for|function|if|import|in|instanceof|new|return|super|switch|throw|try|typeof|var|void|while|with|let|static|yied|await|async|this)(?!\w)/, close: /./, fg: "deepskyblue", rules: []},
			js: {fg: "white", bg: "#202020", rules: ["jsRule", "char", "str", "tempStr", "lineComm", "cageComm", "decNum", "hexNum", "octNum", "binNum", "bigInt", "jsValue", "jsName", "jsRegex"]},
		};
		const copy = Object.assign({}, data);
		copy.main = main in copy ? copy[main] : main;
		return copy;






		const falta = `
.css-wd-code-root    {color: white; background-color: #202020;}
.css-wd-code-base    {color: white;}
.css-wd-code-line    {color: lightsteelblue;}
.css-wd-code-comment {color: darkseagreen;}
.css-wd-code-flag    {color: violet;}
.css-wd-code-name    {color: deepskyblue;}
.css-wd-code-value   {color: gold;}
.css-wd-code-string  {color: lime;}
.css-wd-code-rule    {color: orange;}
.css-wd-code-scope   {color: cyan;}

		/*-- CSS -----------------------------------------------------------------*/
		data.cssFlag  = {init: "!important", close: /./, look: "css-wd-code-flag", rules:[]}
		data.cssFunc  = {init: /[a-z-]+\(/i,  last: ")", look: "css-wd-code-flag", rules:[data.blockComment, data.quotes, data.quote]}
		data.cssValue = {open: ":", close: ";", look: "css-wd-code-value", rules: [data.blockComment, data.quotes, data.quote, data.cssFlag, data.cssFunc]};
		data.cssName  = {open: "{",           close: "}", look: "css-wd-code-name",  rules: [data.blockComment, data.cssValue]};
		data.cssQuery = {init: /[[*.#a-z:]/i, last:  "}", look: "css-wd-code-scope", rules: [data.blockComment, data.quotes, data.quote, data.cssName]};
		data.cssRuleScope = {open: "{",  close: "}", look: "css-wd-code-base",  rules: [data.blockComment, data.cssQuery]};
		data.cssRule      = {init: "@",   last: "}", look: "css-wd-code-rule",  rules: [data.blockComment, data.quotes, data.quote, data.cssRuleScope]};
		type.CSS     = [data.blockComment, data.cssRule, data.cssQuery];
		/*-- XML -----------------------------------------------------------------*/
		data.xmlCode  = {init: `&`,                         last: /\w+\;/,  look: "css-wd-code-flag",  rules: []};
		data.xmlValue = {open: /\=\s*/,                     close: /\W/,    look: "css-wd-code-value", rules: [data.quotes, data.quote]};
		data.xmlName  = {init: /\s/,                        close: /\/?\>/, look: "css-wd-code-name",  rules: [data.xmlValue]};
		data.xmlTag   = {init: /\<\/?[a-zA-Z_](\w|[:-])*/,  last: ">",      look: "css-wd-code-scope", rules: [data.xmlName]};
		data.xmlDoc   = {init: /\<\?[a-zA-Z_](\w|[:-])*/,   last: ">",      look: "css-wd-code-rule",  rules: [data.xmlName]};
		type.XML      = [data.xmlCode, data.xmlComment, data.xmlTag, data.xmlDoc];
		/*-- HTML ----------------------------------------------------------------*/
		data.htmlDoc   = {init: /\<\![a-zA-Z_](\w|[:-])*/, last: ">",      look: "css-wd-code-rule",  rules: [data.xmlName]};
		data.htmlJS    = {open: ">", close: /\<\/script\s*\>/i, look: "css-wd-code-base", rules: type.JS};
		data.htmlCSS   = {open: ">", close: /\<\/style\s*\>/i,  look: "css-wd-code-base", rules: type.CSS};
		data.tagScript = {init: /\<script/i, last: /\<\/script\s*\>/i, look: "css-wd-code-scope", rules: [data.xmlName, data.htmlJS]};
		data.tagStyle  = {init: /\<style/i,  last: /\<\/style\s*\>/i,  look: "css-wd-code-scope", rules: [data.xmlName, data.htmlCSS]};
		type.HTML      = [data.xmlCode, data.xmlComment, data.tagScript, data.tagStyle, data.xmlTag, data.htmlDoc];`;
	},





};
__CSS.push(`/*-- CODE --*/
.css-wd-code {
	display:         block !important;
	position:        relative !important;
	width:           auto !important;
	height:          auto !important;
	padding:         0 !important;
	overflow:        hidden !important;
	border:          var(--var-js-wd-panel-border);
	border-radius:   var(--var-js-wd-panel-radius);
	font-family:     var(--var-js-wd-font-code) !important;
	font-size:       14px !important;
	font-style:      normal !important;
	font-weight:     normal !important;
	text-align:      left !important;
	text-decoration: none !important;
	line-height:     1.5 !important;
	white-space:     pre-wrap !important;
	letter-spacing:  normal !important;
	word-break:      break-word !important;
	tab-size:        2 !important;
}
.css-wd-code > * {
	margin:          0 !important;
	padding:         1em 1em 1em 3em !important;
	border:          none !important;
	display:         inherit !important;
	width:           inherit !important;
	height:          inherit !important;
	overflow:        inherit !important;
	border-radius:   inherit !important;
	font-family:     inherit !important;
	font-size:       inherit !important;
	font-style:      inherit !important;
	font-weight:     inherit !important;
	text-align:      inherit !important;
	text-decoration: inherit !important;
	line-height:     inherit !important;
	white-space:     inherit !important;
	letter-spacing:  inherit !important;
	word-break:      inherit !important;
	tab-size:        inherit !important;
	caret-color:     inherit !important;
}
.css-wd-code > pre {
	position:      relative !important;
	z-index:       0 !important;
	counter-reset: line !important;
}
.css-wd-code > textarea {
	position: absolute !important;
	top:      0 !important;
	bottom:   0 !important;
	right:    0 !important;
	left:     0 !important;
	z-index:  1 !important;
	resize:   none !important;
	background-color:        transparent !important;
	-webkit-text-fill-color: transparent !important;
}
.css-wd-code .css-wd-code-line {
  display:       inline-block !important;
  width:         3em !important;
  margin-left:  -3em !important;
  padding-right: 0.5em;
  text-align:    right !important;
  opacity:       0.3 !important;
}

.css-wd-code .css-wd-code-line:before {
  counter-increment: line !important;
  content:           counter(line) !important;
}`);