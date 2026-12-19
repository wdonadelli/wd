const WDDATASET = {
	/**. '{object data}: Registra os dados utilizados pelos valores dos atributos HTML da biblioteca.**/
	data: {},
	/**. '{void attach(string name, any data)}: Vincula os valores dos atributos HTML da biblioteca a um identificador:
	|Argumento|Descrição|
	|'{name}|Identificador a ser utilizado como valor dos atributos HTML|
	|'{data}|Valor que determina a configuração do atributo  HTML|**/
	attach: function(name, data) {this.data[name] = data;},
	/**. '{object attr(string value, object parser)}: Retorna o valor do atributo anexado a '{data} ou conforme nomenclatura específica (ver '{__DOCODE.attr}), caso contrário, nulo:
	|Argumento|Opcional|Descrição|
	|'{value}|Não|Valor declarado no atributo|
	|'{parser}|Sim|Objeto contendo os tipos de dados de cada propriedade para fins de transformação|
	|""Tabela dos argumentos de '{attr}""|**/
	attr: function(value, parser) {
		parser = __Type(parser).object ? parser : {};
		const data = __Type(this.data[value]).function ? this.data[value]() : this.data[value];
		const text = __DOCODE.attr(value);
		const attr = __Type(data).object ? data : (text.find !== "" ? text.json : null);
		if (attr === null) return null;
		for (let i in parser) {
			if (!(i in attr)) continue;
			let val = new __Type(attr[i]);
			if (parser[i] === "node")
				attr[i] = val.node ? val.value[0] : document.querySelector(String(attr[i]));
			else if (parser[i] === "nodes")
				attr[i] = val.node ? attr[i] : document.querySelectorAll(String(attr[i]));
			else if (parser[i] === "boolean")
				attr[i] = attr[i] === "false" || attr[i] == false ? false : true;
			else if (parser[i] === "number")
				attr[i] = val.number ? val.value : attr[i];
			else if (parser[i] === "array")
				attr[i] = val.array ? val.value : attr[i].split(",");
			else if (parser[i] === "function")
				attr[i] = val.function ? val.value : __Type(window[attr[i]]).function ? window[attr[i]] : null;
		}
		return attr;
	},
	/*-- MÉTODOS DE EVENTO -----------------------------------------------------*/
	/**. '{object onload(object ev)}: Define os procedimentos durante o evento '{load} (documento).**/
	onload: function(ev) {
		const re = /^wd[A-Z]/;
		for (let name in this) {
			if (!re.test(name)) continue;
			let event = new CustomEvent("wddataset", {detail: name, bubbles: true});
			let find  = `[data-${__STRING.case(name, "kebab")}]`;
			let query = Array.from(document.querySelectorAll(find));
			query.forEach(function(v,i,a) {query[i].dispatchEvent(event);}, this);
		}
		return;
	},
	/**. '{object onwdreload(object ev)}: Define os procedimentos durante o evento '{wdreload} (alvo e descendentes).**/
	onwdreload: function(ev) {
		const re = /^wd[A-Z]/;
		for (let name in this) {
			if (!re.test(name)) continue;
			let event = new CustomEvent("wddataset", {detail: name, bubbles: true});
			let find  = `[data-${__STRING.case(name, "kebab")}]`;
			let query = [ev.target].concat(Array.from(ev.target.querySelectorAll(find)));
			query.forEach(function(v,i,a) {query[i].dispatchEvent(event);}, this);
		}
		return;
	},
	/**. '{object onwddataset(object ev)}: Define os procedimentos durante o evento '{wddataset} (alvo).**/
	onwddataset: function(ev) {
		if (ev.detail in this && ev.detail in ev.target.dataset)
			this[ev.detail](ev);
		return;
	},
	/**FIXME apagar?. '{object onresize(object ev)}: Define os procedimentos durante o evento '{resize} (documento).**/
	onresize: function(ev) {
		[].forEach(function(name,i,a) {this[name](ev);}, this);
		return;
	},
	/**. '{object onclick(object ev)}: Define os procedimentos durante o evento '{onclick} (alvo).**/
	onclick: function(ev) {
		["wdTools"].forEach(function(name,i,a) {
			if ("dataset" in ev.target && name in ev.target.dataset) this[name](ev);
		}, this);
		return;
	},
	/**. '{object onsubmit(object ev)}: Define os procedimentos durante o evento '{onsubmit} (alvo).**/
	onsubmit: function(ev) {
		[].forEach(function(name,i,a) {
			if ("dataset" in ev.target && name in ev.target.dataset) this[name](ev);
		}, this);
		return;
	},






	/*-- ATRIBUTOS PERMANENTES -------------------------------------------------*/
	wdTools: function(ev) {
		if (ev.type !== "click") return;
		const data = this.attr(ev.target.dataset.wdTools, {query: "node"});
		//FIXME consertar método attach de __TOOLS

		//full (node), select (node), exec (object), copy (node), write (string)
		//if (data) __TOOLS.attach(data);
		console.log("wdTools", data)


		return;
	},





	/*-- ATRIBUTOS SEM REGISTRO ------------------------------------------------*/
	/**. '{void wdLoad(object ev)}: Carrega um conteúdo externo:
	|Nome|Tipo|Opcional|Descrição|
	|'{replace}|boolean|Sim|Ver '{__LOADER}|
	|Demais propriedades|Any|Não|Ver '{__REQUEST}|
	|""Tabela de configuração do atributo wdLoad""|**/
	wdLoad: function(ev) {
		const data = this.attr(ev.target.dataset.wdLoad, {format: "function", plan: "array", pie: "array", bar: "array"});
		delete ev.target.dataset.wdLoad;
		if (data) __LOADER.fHTML(ev.target, data);
		return;
	},
	/**. '{void wdRepeat(object ev)}: Cria elementos filhos a partir de um modelo conforme especificado em um arquivo externo:
	|Nome|Tipo|Opcional|Descrição|
	|'{model}|string|Sim|Ver '{__LOADER}|
	|Demais propriedades|Any|Não|Ver '{__REQUEST}|
	|""Tabela de configuração do atributo wdRepeat""|**/
	wdRepeat: function(ev) {
		const data = this.attr(ev.target.dataset.wdRepeat);
		delete ev.target.dataset.wdRepeat;
		if (data) __LOADER.fRepeat(ev.target, data, data.model);
		return;
	},
	/*-- ATRIBUTOS COM REGISTRO ------------------------------------------------*/
	/**. '{void wdDetach(object ev)}: Desvincula o elemento registrados retornando ao estado inicial.**/
	wdDetach: function(ev) {
		delete ev.target.dataset.wdDetach;
		__HEAP.detach(ev.target);
		return;
	},
	/**. '{void wdMask(object ev)}: Aplica uma máscara ao conteúdo textual do elemento a partir de um modelo.
	|Nome|Tipo|Opcional|Descrição|
	|'{model}|string|Não|Modelo da máscara|
	|""Tabela de configuração do atributo wdMask""|**/
	wdMask: function(ev) {
		const data = this.attr(ev.target.dataset.wdMask);
		delete ev.target.dataset.wdMask;
		if (data) __MASK.attach(ev.target, data.model);
		return;
	},
	/**. '{void wdFilter(object ev)}: Estabelece um localizador de palavras no texto exibindo o elemento filho que contém o fragmento procurado:
	|Nome|Tipo|Opcional|Descrição|
	|'{list}|node|Não|Elemento a procurar pelos fragmento|
	|'{size}|integer|Sim|Quantidade mínima de caracteres para executar o filtro|
	|""Tabela de configuração do atributo wdFilter""|**/
	wdFilter: function(ev) {
		const data = this.attr(ev.target.dataset.wdFilter, {list: "node", size: "number"});
		delete ev.target.dataset.wdFilter;
		if (data) __FILTER.attach(ev.target, data.list, data.size);
		return;
	},
	/**. '{void wdTab(object ev)}: Transforma o elemento num conjunto de paineis controlados por abas:
	|Nome|Tipo|Opcional|Descrição|
	|'{orientation}|string|Não|Disposição das abas: '{horizontal} (padrão) ou '{vertical}|
	|""Tabela de configuração do atributo wdTab""|**/
	wdTab: function(ev) {
		const data = this.attr(ev.target.dataset.wdTab);
		delete ev.target.dataset.wdTab;
		if (data) __TAB.attach(ev.target, data.orientation);
		return;
	},
	/**. '{void wdSlide(object ev)}: Transforma o elemento num carrossel de paineis controlados por abas:
	|Nome|Tipo|Opcional|Descrição|
	|'{time}|integer|Não|Intervalo de tempo de transição dos i{slides} em segundos|
	|""Tabela de configuração do atributo wdSlide""|**/
	wdSlide: function(ev) {
		const data = this.attr(ev.target.dataset.wdSlide, {time: "number"});
		delete ev.target.dataset.wdSlide;
		if (data) __SLIDE.attach(ev.target, data.time);
		return;
	},
	/**. '{void wdMenu(object ev)}: Define um menu suspenso:
	|Nome|Tipo|Opcional|Descrição|
	|'{list}|Array|Não|Ver objeto '{__MENU}|
	|'{type}|String|Não|Ver objeto '{__MENU}|
	|'{call}|Function|Sim|Ver objeto '{__MENU}|
	|""Tabela de configuração do atributo wdMenu""|**/
	wdMenu: function(ev) {
		const data = this.attr(ev.target.dataset.wdMenu);
		delete ev.target.dataset.wdMenu;
		if (data) __MENU.attach(ev.target, data.list, data.type, data.call);
		return;
	},
	/**. '{void wdDrag(object ev)}: Define elementos arrastáveis e de queda (ver '{__DRAG}):
	|Nome|Tipo|Opcional|Descrição|
	|'{drop}|string|Não|Seletor CSS para definir os elementos de queda|
	|'{effect}|string|Não|Efeito de queda|
	|'{call}|function|Sim|Função a ser disparada durante o procedimento|
	|""Tabela de configuração do atributo wdDrag""|**/
	wdDrag: function(ev) {
		const data = this.attr(ev.target.dataset.wdDrag, {link: "nodes", copy: "nodes", move: "nodes", call: "function"});
		delete ev.target.dataset.wdDrag;
		if (data) __DRAG.attach(ev.target, data, data.call);
		return;
	},
	/**. '{void wdDrop(object ev)}: Define elementos de soltura de arquivos (ver '{__DROP}):
	|Nome|Tipo|Opcional|Descrição|
	|'{effect}|string|Não|Efeito da queda|
	|'{call}|function|Sim|Função a ser durante o procedimento|
	|""Tabela de configuração do atributo wdDrop""|**/
	wdDrop: function(ev) {
		const data = this.attr(ev.target.dataset.wdDrop, {call: "function"});
		delete ev.target.dataset.wdDrop;
		if (data) __DROP.attach(ev.target, data.effect, data.call); //target ou currentTarget?
		return;
	},
	/**. '{void wdMove(object ev)}: Define elementos para fins de movimentação e redimensionamento (ver '{__MOVE}):
	|Nome|Tipo|Opcional|Descrição|
	|'{key}|string|Não|Tecla para iniciar a ferramenta durante o foco|
	|""Tabela de configuração do atributo wdMove""|**/
	wdMove: function(ev) {
		const data = this.attr(ev.target.dataset.wdMove, {key: "string"});
		delete ev.target.dataset.wdMove;
		if (data) __MOVE.attach(ev.target, data.key);
		return;
	},
	/**. '{void wdDevice(object ev)}: Define elementos para fins de controle de atributos CSS (ver '{__DEVICE}):
	|Nome|Tipo|Opcional|Descrição|
	|'{phone}|string|Sim|Atributos CSS a serem aplicados em telas pequenas (var{0 <= x < 600})|
	|'{tablet}|string|Sim|Atributos CSS a serem aplicados em telas Medianas (var{600 <= x < 768})|
	|'{desktop}|string|Sim|Atributos CSS a serem aplicados em telas maiores (var{768 <= x})|
	|'{mobile}|string|Sim|Atributos CSS a serem aplicados em telas diferentes de '{desktop} (var{0 <= x < 768px})|
	|""Tabela de configuração do atributo wdDevice""|**/
	wdDevice: function(ev) {
		const data = this.attr(ev.target.dataset.wdDevice);
		delete ev.target.dataset.wdDevice;
		if (data) __DEVICE.attach(ev.target, data);
		return;
	},






	/*
	|'{url}|Sim|Sim|Sim|Dado obrigatório que define o alvo da requisição ou leitura.|
	|'{call}|Sim|Sim|Sim|Disparador a ser chamado durante a interação.|
	|'{type}|Sim|Sim|Sim|Define o tipo de resposta.|
	|'{timeout}|Sim|Não|Sim|Inteiro que define o tempo máximo da interação em milissegundos, se implementado.|
	|'{headers}|Sim|Não|Sim|Define o cabeçalho com as informações a enviar na interação.|
	|'{body}|Sim|Não|Sim|Define os dados a serem enviados na interação.|
	|'{method}|Sim|Não|Sim|Define a forma a realizar a interação (GET, POST, HEAD...).|
	- a{async}@href{https://developer.mozilla.org/pt-BR/docs/Web/API/XMLHttpRequest#async}target{_blank} (boolean);
	- a{user}@href{https://developer.mozilla.org/pt-BR/docs/Web/API/XMLHttpRequest#user}target{_blank} (string);
	- a{password}@href{https://developer.mozilla.org/pt-BR/docs/Web/API/XMLHttpRequest#password}target{_blank} (string);
	- a{withCredentials}@href{https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/withCredentials}target{_blank} (boolean);
	- a{overrideMimeType}@href{https://developer.mozilla.org/pt-BR/docs/Web/API/XMLHttpRequest#overridemimetype}target{_blank}
	*/

	wdForm: function(ev) {
		const data = this.attr(ev.target.dataset.wdForm, {
			call: "function", timeout: "number", async: "boolean", withCredentials: "boolean", check: "function"
		});
		delete ev.target.dataset.wdForm;
		if (data) __FORMDATA.attach(ev.target, data);
		return;
	},






	/*--------------------------------------------------------------------------*/
	/**. '{void handleEvent(object ev)}: Manipular principal do objeto.**/
	handleEvent: function(ev) {
		if (ev.type === "load")      return this.onload(ev);
		if (ev.type === "wddataset") return this.onwddataset(ev);
		if (ev.type === "wdreload")  return this.onwdreload(ev);
		if (ev.type === "click")     return this.onclick(ev);
		if (ev.type === "submit")    return this.onsubmit(ev);
		if (ev.type === "resize")    return this.onresize(ev);
		return;
	},
};
/*-- eventos da biblioteca --*/
window.addEventListener("load",        __CSS);
window.addEventListener("load",       __HASH);
window.addEventListener("wdreload",   __HASH);
window.addEventListener("resize",     __HASH);
window.addEventListener("hashchange", __HASH);
window.addEventListener("resize",     __DEVICE);
window.addEventListener("load",        WDDATASET);
//window.addEventListener("resize",      WDDATASET);//FIXME apagar se não tiver nenhum elemento aqui
window.addEventListener("click",       WDDATASET);
//window.addEventListener("submit",      WDDATASET);
document.addEventListener("wddataset", WDDATASET);
document.addEventListener("wdreload",  WDDATASET);
