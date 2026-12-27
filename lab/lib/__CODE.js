/**
#3 Código Fonte
	O objeto '{__CODE} renderiza uma condificação genérica para o formato HTML, atribuindo-a coloração:
	- As regras são definidas por meio de um objeto, cuja propriedade define o seu nome;
	- A propriedade '{main} é obrigatória e define as regras da camada externa do código (principal); e
	- Cada regra é um objeto contendo os parâmetros que definem o início e o encerramenta da captura (escopo), sua coloração (destaque) e as regras internas.
	. Início da Captura do Escopo:
		. As propriedades '{init} e '{open} são expressões regulares que definem os componentes para iniciar o escopo;
		. Na propriedade '{init}, os componentes definidos participam do destaque;
		. Na propriedade '{open}, os componentes definidos não participam do destaque; e
		. A propriedade '{init} é prevalente sobre '{open}, sendo obrigatória uma delas;
	. Fim da Captura do Escopo:
		. As propriedades '{last} e '{close} são expressões regulares que definem os componentes para encerrar o escopo;
		. Na propriedade '{last}, os componentes definidos participam do destaque;
		. Na propriedade '{close}, os componentes definidos não participam do destaque; e
		. A propriedade '{last} é prevalente sobre '{close}, sendo obrigatória uma delas.
		. Na propriedade '{last} há avanço na leitura do código, o que não ocorre com a propriedade '{close}; FIXME por quê?
	. Coloração do Escopo (Destaque):
		. A propriedade '{fg} é uma string que define a cor CSS da fonte a ser aplicada ao escopo.
		. A propriedade '{bg} é uma string que define a cor CSS de fundo a ser aplicada ao escopo.
	. Regras Internas do Escopo (subregras):
		. A propriedade '{rules} define as regras internas de cada escopo;
		. Trata-se de uma lista contendo o nome (strings) das regras definidas no objeto principal para serem aplicadas dentro do escopo;
		. Esse é a única propriedade avaliada em '{main};
		. A regra '{main} e a própria regra do escopo não podem ser definidas como regra interna;
		. A mesma regra pode ser utilizada em diversos escopos e será avaliada na ordem definida na lista.
	. Copiando Regras:
		. A propriedade '{copy} é uma string que permite copiar as configurações de outra regra definida;
		. Não é possível copiar a regra '{main} assim como se autocopiar; e
		. As propriedades da regra definida será copiada e apenas as propriedades informadas serão sobrescritas.**/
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
	/**. '{regexp atom(any base)}: Adequa o valor recebido para expressão regular destinada a captura de escopos.**/
	atom: function(base) {
		if (typeof base === "object" && base instanceof RegExp)
			return new RegExp("^"+base.source.replace(/^\^/, ""), base.flags);
		return new RegExp("^"+String(base).normalize().replace(/(\W)/g, `\\$1`));
	},


	//TODO testando JS
	JS: {
		escape:  {init: "\\", last: /./, fg: "red", rules: ["escape"]},
		escape2: {copy: "escape", fg: "violet", rules: ["main"]},
		quotes:  {copy: "quotes", init: `"`,  last: `"`, fg: "green", rules: ["escape2"]},
		quote:   {init: `'`,  last: `'`, fg: "green", rules: ["escape2"]},
		strCode: {init: "${", last: "}", fg: "blue",   rules: ["quotes", "quote"]},
		string:  {init: "`",  last: "`", fg: "green", rules: ["escape", "strCode"]},
		main:    {rules: ["escape", "quotes", "quote"]}
	},





	/**. '{array rules(array list)}: Adequa as regras de escopo para uso da ferramenta.**/
	rules: function(rules, name, driver) {
		const rule = rules[name];
		/*-- checagem de regras --*/
		if (name in driver)       return;
		if (!(name in rules))     throw new Error(`Regra não encontrada!`);
		if (!__Type(rule).object) throw new Error(`Erro na definição da regra!`);
		/*-- definindo regra no direcionador --*/
		driver[name] = Object.create(null);
		driver[name].name = name;
		/*-- copiando regra de outro escopo (não pode copiar main e nem se autocopiar) --*/
		if (name !== "main" && "copy" in rule && rule.copy in rules && rules.copy !== "main" && rules.copy !== name) {
			this.rules(rules, rule.copy, driver);
			Object.assign(driver[name], driver[rule.copy]);
		}
		/*-- regras internas do escopo (não pode ser main ou autocopiar) --*/
		const RULES = Array.isArray(rule.rules) ? rule.rules : (Array.isArray(driver[name].rules) ? driver[name].rules : []);
		driver[name].rules = RULES.map(function(v,i,a) {
			if (v === "main" || name === v) return null;
			this.rules(rules, v, driver);
			return driver[v];
		}, this).filter(function(v,i,a) {return v !==  null;});
		if (name === "main") return;
		/*-- cores do escopo --*/
		driver[name].fg = rule.fg ? rule.fg : (driver[name].fg ? driver[name].fg : "inherit");
		driver[name].bg = rule.bg ? rule.bg : (driver[name].bg ? driver[name].bg : "inherit");
		/*-- abertura/encerramento do escopo --*/
		const INIT = rule.init ? "init" : (rule.open  ? "open"  : (driver[name].init ? "init" : "open"));
		const LAST = rule.last ? "last" : (rule.close ? "close" : (driver[name].last ? "last" : "close"));
		driver[name][INIT] = rule.init || rule.open  ? this.atom(rule[INIT]) : (driver[name].init || driver[name].open  ? driver[name][INIT] : null);
		driver[name][LAST] = rule.last || rule.close ? this.atom(rule[LAST]) : (driver[name].last || driver[name].close ? driver[name][LAST] : null);
		if (!driver[name][INIT] || !driver[name][LAST]) throw new Error(`Falha na delimitação do escopo!`);
		return;
		//FIXME apagar isso
		return !Array.isArray(list) ? [] : list.map(function(v,i,a) {
			/*-- checando item --*/
			if (v === null || typeof v !== "object") return null;
			/*-- capturando e checando atributos de extremidades --*/
			let init = "init" in v ? "init" : ("open"  in v ? "open"  : null);
			let last = "last" in v ? "last" : ("close" in v ? "close" : null);
			if (init === null || last === null) return null;
			/*-- capturando e checando valores de extremidades --*/
			const rule = {};
			rule[init] = this.atom(v[init]);
			rule[last] = this.atom(v[last]);
			rule.rules = this.rules(v.rules);
			rule.look  = String(v.look);;
			if (rule[init] === null || rule[last] === null) return null;
			/*-- retornando regra --*/
			return rule;
		}, this).filter(function(v,i,a) {return v !== null;});
	},
	/**. '{object match(string code, array rules)}: Checa o casamento de alguma regra no início do código e a retorna ou nulo.**/
	match: function(code, rules) {
		for (let i = 0; i < rules.length; i++) {
			if (rules[i]["init" in rules[i] ? "init" : "open"].test(code))
				return rules[i];
		}
		return null;
	},
	/**. '{object encode(object data, object scope, array rules)}: Construtor da estrutura HTML do código:
	|Argumento|Descrição|
	|data|Objeto que contém os dados da estrutura, utilizado para administrar a evoluçao da contrução.|
	|scope|Regra de abertura e encerramento do escopo.|
	|rules|Regas vigentes dentro do escopo.|**/
	encode:  function(data, scope, rules) {
		/*-- dados da análise --*/
		const INIT  = scope === null ? null : ("init" in scope ? "init" : "open");
		const LAST  = scope === null ? null : ("last" in scope ? "last" : "close");
		const LOOK  = scope === null ?   "" : scope.look;
		const init  = scope === null ? null : scope[INIT];
		const last  = scope === null ? null : scope[LAST];
		/*-- capturar abertura do scopo --*/
		if (INIT !== null) {
			let span = `<span class="${LOOK}" >`;
			let find = data.code.slice(data.i).match(init);
			let html = this.swap(find[0]);
			data.html.push(INIT === "init" ? span + html : html + span);
			data.i += find[0].length;
		}
		/*-- capturar dados do scopo --*/
		while(data.i < data.code.length) {
			let text = data.code.slice(data.i);
			let rule = this.match(text, rules);
			//console.log(rule)
			/*-- regra localizada --*/
			if (rule !== null) {
				this.encode(data, rule, rule.rules);
			}
			/*-- regra não localizada --*/
			else {
				/*-- checar fim do escopo --*/
				if (LAST !== null) {
					let end = text.match(last);
					if (end !== null) {
						let html = this.swap(end[0]);
						let span = "</span>";
						data.html.push(LAST === "last" ? html + span : span);
						data.i += LAST === "last" ? end[0].length : 0;
						return data;
					}
				}
				/*-- adicionar caractere ao escopo --*/
				let ahead = text.match(/^[a-zA-Z_]+/)
				data.html.push(this.swap(ahead === null ? text[0] : ahead[0]));
				data.i += ahead === null ? 1 : ahead[0].length;
			}
		}
		return data;
	},
	/**. '{string code(string code, array rules)}: Retorna a string renderizada do código no formato HTML. O método não tem por objetivo corrigir erros no código fonte, apenas define uma forma de destaque genérico. O argumento '{rules} deve ser o retorno do método '{rules}.**/
	code: function(code, rules) {
		const line = `<span class="css-wd-code-line"></span>`;
		const data = {code: String(code).normalize(), html: [], i: 0};
		this.encode(data, null, rules);
		const html = data.html.join("").split("\n");
		return line + html.join("\n" + line);
	},

	/**. '{object heap}: Guarda os registros da regras aplicadas aos códigos para edição.**/
	heap: {},
	/**. '{void render(node textarea)}: Obtem o valor do elemento i{textarea} e o transfere renderizado para elemento de fundo.**/
	render: function(textarea) {
		if (textarea.id in this.heap) {
			const code = this.code(textarea.value, this.heap[textarea.id].rules);
			const swap = textarea.parentElement.querySelector(".css-wd-code-root");
			const root = __HTML("pre", {className: "css-wd-code-root", innerHTML: code, tabIndex: -1, translate: false});
			if (swap === null)
				textarea.parentElement.appendChild(root);
			else
				textarea.parentElement.replaceChild(root, swap);
		}
		return;
	},


	/**. '{void attach(node form, object devices)}: Atribui o mecanismo de controle, submissão e requisição a partir de um formulário HTML:
	|Argumento|Descrição|
	|'{form}|Formaulário HTML a receber a ferramenta|
	|'{config}|Propriedades para a checagem e requisição|**/





	//FIXME
	/**. '{void attach(node textarea, any rules, boolean editable)}: Prepara o '{textarea} para renderização do código:
	|Argumento|Tipo|Descrição|
	|textarea|node|Campo de formulário para definir o texto do código|
	|rules|array|Uma lista de objetos contendo as regras de captura (ver método '{rules})|
	|rules|string|Carrega um modelo de capturas pré-definido (ver propriedade '{template})|
	|editable|boolean|Se verdadeiro, será permitida a edição do código via teclado|
	. Quando o argumento '{editable} for definido como verdadeiro e o foco estiver sobre o editor, a tecla kbd{Esc} permitirá alternar a habilitação da edição do texto possibilitando o uso da tecla kbd{Tab} para manipular o código ou navegar pela página.**/
	attach: function(textarea, rules, editable) {
		if (!(textarea instanceof HTMLTextAreaElement)) return;
		const driver = {};
		this.rules(rules, "main", driver);
		const data = {
		  attr:   __HEAP.getAttr(textarea,  "class", "readonly", "spellcheck", "translate", "disabled"),
		  rules: rules,
		  driver: driver,
		  editable: editable === true,
		  frame: __HTML("div", {className: "css-wd-code", translate: false}),
		};
		__HEAP.attach(textarea, data, this);
		/*-- construir editor ainda não definido --*/
		__HTML(textarea, {
			className:  "css-wd-code-edit",
			readOnly:   true,
			id:         __ID.id(textarea),
			spellcheck: false,
			translate:  false,
			disabled:   false,
			addEventListener: {keydown: this, input: this}
		});
		textarea.parentElement.replaceChild(data.frame, textarea);
		frame.appendChild(textarea);
		//TODO





		/*-- configurando a pilha --*/
		this.heap[textarea.id] = {editable: editable === true};
		/*-- definindo regras --*/
		const model = this.template;
		if (Array.isArray(rules))
			this.heap[textarea.id].rules = this.rules(rules);
		else if (String(rules).toUpperCase() in model)
			this.heap[textarea.id].rules = this.rules(model[rules.toUpperCase()]);
		else
			this.heap[textarea.id].rules = this.rules(this.isHTML(textarea.value) ? model.HTML : model.JS);
		/*-- renderização inicial --*/
		this.render(textarea);
		return;
	},
	/**. '{void detach(node textarea)}: Remove o mecanismo de destaque de codificação.**/
	detach: function(textarea) {
		const data = __HEAP.data(textarea, this);
		if (data === null) return;
		__HEAP.resetAttr(data.attr);
		__HTML(textarea, {removeEventListener: {keydown: this, input: this}});
		textarea.parentElement.replaceChild(textarea, data.frame);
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
	/**. '{void keydown(object ev)}: Manipulador para habilitar e desabilitar a edição do código e tecla kbd{tab}.**/
	keydown: function(ev) {
		/*-- habilitar/desabilitar edição --*/
		if (ev.key === "Escape") {
			ev.target.readOnly = !ev.target.readOnly;
			if (ev.target.readOnly) ev.target.focus();
		}
		/*-- habilitar tab na edição --*/
		else 	if (ev.key === "Tab" && !ev.target.readOnly) {
			ev.preventDefault();
			if (!ev.shiftKey) {
				this.insertKey(ev.target, "\t");
      	this.render(ev.target);
      }
		}
		return;
	},
	/**. '{void input(object ev)}: Manipulador para editar o código.**/
	input: function(ev) {
		return this.render(ev.target);
	},
	/**. '{void handleEvent(object ev)}: Disparador de manipulação chamado durante os eventos '{input}.**/
	handleEvent: function(ev) {
		/*-- retornar se o textarea não estiver na pilha --*/
		if (!(ev.target.id in this.heap))      return;
		/*-- retornar ao manipular quando não permitido --*/
		if (!this.heap[ev.target.id].editable) return;
		/*-- chamar eventos --*/
		if (ev.type in this) this[ev.type](ev);
		return;
	},




	/**. '{object template}: Fornece modelos simplificados (HTML, XML, JS e CSS) de sistemas de capturas**/
	get template() {
		const data = {};
		const type = {};

		/*-- strings --*/
		data.escape  = {init: "\\", last: /./, look: "css-wd-code-flag",   rules: []};
		data.quotes  = {init: `"`,  last: `"`, look: "css-wd-code-string", rules: [data.escape]};
		data.quote   = {init: `'`,  last: `'`, look: "css-wd-code-string", rules: [data.escape]};
		data.strCode = {init: "${", last: "}", look: "css-wd-code-flag",   rules: [data.quotes, data.quote]};
		data.string  = {init: "`",  last: "`", look: "css-wd-code-string", rules: [data.escape, data.strCode]};

		/*-- comments --*/
		data.flagComment  = {init: /(TODO|FIXME|OPTIMIZE|HACK|REVIEW)(?!\w)/, close: /./, look: "css-wd-code-flag", rules: []};
		data.lineComment  = {init: "//",   close: "\n",  look: "css-wd-code-comment", rules: [data.flagComment]};
		data.blockComment = {init: "/*",   last: "*/",   look: "css-wd-code-comment", rules: [data.flagComment]};
		data.xmlComment   = {init: "<!--", last: "-->",  look: "css-wd-code-comment", rules: [data.flagComment]};

		/*-- number --*/
		data.number  = {init: /(0x[a-fA-F0-9]+|0[bB][01]+|0o[0-7]+|d+n|(\.?\d+|\d+\.\d+)([eE][+-]?\d+)?)(?!\w)/, close: /./, look: "css-wd-code-value", rules: []};

		/*-- JAVASCRIPT ----------------------------------------------------------*/
		data.jsRule  = {init: `"use strict"`, close: /./, look: "css-wd-code-rule", rules: []};
		data.jsValue = {init: /(false|null|true|undefined|NaN|Infinity|\d+n)(?!\w)/, close: /./, look: "css-wd-code-value", rules: []};
		data.jsName  = {init: /(break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|finally|for|function|if|import|in|instanceof|new|return|super|switch|throw|try|typeof|var|void|while|with|let|static|yied|await|async|this)(?!\w)/, close: /./, look: "css-wd-code-name", rules: []};
		//FIXME acho que tem um erro na proxima regexp ":?"?
		data.jsRegex = {init: /\/(?:\[(:?\\\]|[^\]])*\]|\\.|[^/])*\/[gimuy]?/i, close: /./, look: "css-wd-code-value", rules: []};
		type.JS = [data.jsRule, data.quotes, data.quote, data.string, data.lineComment, data.blockComment, data.number, data.jsValue, data.jsName, data.jsRegex];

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
		type.HTML      = [data.xmlCode, data.xmlComment, data.tagScript, data.tagStyle, data.xmlTag, data.htmlDoc];

		return type;
	},





};
__CSS.push(`/*-- CODE --*/
.css-wd-code {
	display:  block;
	position: relative;
	width:    auto;
	height:   auto;
	padding:  0;
	overflow: hidden;
	border:   thin solid #000000;
	border-radius: 0.2em;
}
.css-wd-code-root, .css-wd-code-edit {
	display:         block;
	width:           auto;
	height:          auto;
	margin:          0;
	padding:         1em 1em 1em 3em;
	overflow:        hidden;
	border:          none;
	font-family:     var(--var-js-wd-font-code);
	font-size:       16px;/*var(--var-js-wd-font-size);*/
	font-style:      normal;
	font-weight:     normal;
	text-align:      left;
	text-decoration: none;
	white-space:     pre-wrap;
	letter-spacing:  normal;
	word-break:      break-all;
	tab-size: 4;
}
.css-wd-code-root {
	position: relative;
	z-index:  0;
	counter-reset: line;
}
.css-wd-code-edit {
	position: absolute;
	top:      0;
	bottom:   0;
	right:    0;
	left:     0;
	z-index:  1;
	resize:   none;
	-webkit-text-fill-color: transparent;
}
.css-wd-code-line:before {
	counter-increment: line;
  content: counter(line);
  display: inline-block;
  width: 2.5em;
  margin-left: -3em;
  text-align: right;
  opacity: 0.3;
}

/*-- cores --*/
.css-wd-code-edit    {color: white; background-color: transparent;}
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
`);


/* TODO o que acha disso?
{
	words:  {type: "keys", value: /(new|let|var|const)/, rule: [], high: ""}, //palavras chaves
	var:    {type: "data", value: /(undefined|null)/,   rule: [], high: ""}, //dados
	scape:  {type: "char", value: /\\\s/,                rule: [], high: ""}, //caracteres
	quotes: {type: "cage", open: '"', close: '"',        rule: [scape], high: ""}, //gaiola
	quote:  {type: "cage", open: "'", close: "'",        rule: [scape], high: ""},
	inside: {type: "cage", open: "${", close: "}",       rule: [scape, main], high: ""},
	aphos:  {type: "cage", open: "`", close: "`",        rule: [scape, inside], high: ""},
	main:   {type: "none",                               rule: [words, var, quotes, quote], high: ""}, //nenhum
}
*/