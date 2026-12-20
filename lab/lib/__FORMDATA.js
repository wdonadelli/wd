/**
#3 Campos de Formulários
	O objeto '{__FORMDATA} tem por objetivo definir o comportamento ao submeter um formulário HTML:
	- Ao ser submetido, o comportamento padrão será interrompido;
	- A definição de valores dos campos de formulário segue as regras da biblioteca (ver '{__FORMTYPES});
	- Um conjunto de propriedades definirá o comportamento da requisição;
	- As propriedades de requisição são aquelas utilizadas para o método '{send} do objeto '{__REQUEST};
	- Se alguma propriedade chave não for definida, será utilizado o atributo estabelecido no formulário;
	- Será possível atribuir o método '{check} às propriedades para efetuar a análise da validade do campo;
	- As validações nativas permanecerão ativas, exceto se bloqueadas na construção do formulário;
	- A validade do campo será checada a cada mudança de valor e ao submeter o formulário;
	- A função de chegagem receberá como argumento um objeto com os dados do campo (tipo, nome, valor) para avaliar a validade;
	- Se a função identificar valor inválido, deverá retornar uma frase explicativa para vinculá-la ao elemento;
	- Se a função não identificar valor inválido, deverá retornar uma '{string} vazia;
	- Para ser elegível, o tipo de formulário deve ser elegível nativamente;
	- Para ser elegível, o campo não pode estar desabilitado;
	- Para ser elegível, o campo deve estar vinculado a um formulário;
	- Para ser elegível, o nome do campo não pode ser vazio;
	- Para ser elegível, os campos de '{radio} e '{checkbox} devem estar acionados;
	- Para ser elegível, o formulário não pode conter campos inválidos, customizado ou nativo;e
	- Campos sem validade nativa, poderão ser invalidados pela biblioteca.**/
const __FORMDATA = {
	/**. '{string tag(node node)}: Informa a tag do elemento (minúsculo).**/
	tag: function(node) {return node.tagName.toLowerCase();},
	/**. '{string name(node node)}: Retorna o nome do elemento ou vazio se inexistente.**/
	name: function(node) {
		return "name" in node ? String(node.name).trim() : (node.hasAttribute("name") ? node.getAttribute("name") : "");
	},
	/**. '{string type(node node)}: Informa o tipo de campo de formulário (minúsculo) ou vazio se não formulário.**/
	type: function(node) {
		let tag = this.tag(node);
		if (tag === "input" || tag === "button") {
			const attr = String(node.getAttribute("type")).toLowerCase();
			const prop = String(node.type).toLowerCase();
			tag = attr in __FORMTYPES ? attr : (prop in __FORMTYPES ? prop : tag);
		}
		return tag in __FORMTYPES ? tag : "";
	},
	/**. '{any value(node node, any value)}: Define ou retorna o valor da propriedade/atributo '{value} do nó.**/
	value: function(node, value) {
		const type = this.type(node);
		/*-- formulário --*/
		if (type !== "") return __FORMTYPES[type](node, value);
		/*-- outros elementos --*/
		if (value !== undefined) {
			if ("value" in node)
				node.value = value;
			else
				node[value === null ? "removeAttribute" : "setAttribute"]("value", value);
		}
		return "value" in node ? node.value : node.getAttribute("value");
	},
	/**. '{string label(node node)}: Retorna o rótulo atrelados ao elemento.**/
	label: function(node) {
	  if (node.labels) {
	    for (let i = 0; i < node.labels.length; i++) {
	      let label = node.labels[i].textContent.trim();
	      if (label !== "") return label;
		  }
		}
	  if (node.hasAttribute("aria-labelledby")) {
      const list = node.getAttribute("aria-labelledby").trim().split(/\s+/);
      for (let i = 0; i < list.length; i++) {
      		let label = document.getElementById(list[i]).textContent.trim();
	      if (label !== "") return label;
	    }
	  }
	  if (node.hasAttribute("aria-label") && node.getAttribute("aria-label").trim() !== "") {
	    return node.getAttribute("aria-label").trim();
	  }
	  if ((/^(submit|reset|button)$/).test(this.type(node))) {
	    return (this.tag(node) === "input" ? node.value : node.textContent).trim();
	  }
	  return "";
	},
	/**. '{boolean hasMask(node node)}: Informa se o campo tem máscara nativa.**/
	hasMask: function(node) {
    if (this.type(node) !== "") {
		  const error = "A1!@#$%¨&*()+";
		  const clone = node.cloneNode();
	    	try {clone.value = error;} catch(e) {}
			return clone.value !== error;
		}
		return false;
	},
	/**. '{boolean freeEdit(node node)}: Informa se o elemento possui edição livre (habilitado e sem máscara nativa).**/
	freeEdit: function(node) {
		if (this.type(node) === "") return node.isContentEditable;
		return !(node.readOnly || node.disabled || this.hasMask(node));
	},
	/**. '{boolean nativeKeyClick(node node, string key)}: Informa se o elemento possui clique nativo pela tecla informada.**/
	nativeKeyClick: function(node, key) {
		const bttn = (/^(button|reset|submit|image)$/i).test(this.type(node));
		const link = this.tag(node) === "a" && node.hasAttribute("href")
		return (link && key === "Enter") || (bttn && (key === "Enter" || key === " "));
	},
  /**. '{string mainError}: Retorna uma mensagem de texto padrão para erro de formulário.**/
	get mainError() {
		return __HTML("input", {pattern: "[0-9]", value: "ABC", lang: __LANG.value.join(" ")}).validationMessage.replace("[0-9]", "");
	},
  /**. '{boolean hasError(node field)}: Informa se o campo de formulário possui erro.**/
  hasError: function(field) {
    return "checkValidity" in field ? !field.checkValidity() : false;
  },
  /**. '{string customError(node field, string value)}: Define e retorna a mensagem de erro do campo de formulário.**/
  customError: function(field, value) {
    if ("setCustomValidity" in field) {
      if (arguments.length > 1)
        field.setCustomValidity(value === undefined || value === null || String(value).trim() === "" ? "" : String(value).trim());
      return field.validationMessage;
    }
    return "";
  },
  /**. '{string reportError(node field)}: Dispara a mensagem de erro do campo de formulário.**/
  reportError: function(field) {
    if (this.hasError(field)) {
      ("reportValidity" in field ? field.reportValidity() : alert(this.customError(field)));
      field.focus();
    }
    return;
  },
  /**. '{boolean checkError(node field, function check)}: Checa o campo, define sua mensagem de erro e retorna se o erro foi encontrado.**/
	checkError: function(field, check) {
		const arg = {name: this.name(field), type: this.type(field), value: this.value(field), node: field};
		const err = typeof check === "function" ? check(field) : "";
		const ok  = err === null || err === undefined || String(err).trim() === "";
		this.customError(field, ok ? "" : String(err).trim());
		return !ok;
	},















	//TODO
	/**. '{object toSubmit(any action, string method)}: O argumento '{action} é a URL (string ou objeto URL) e o argumento '{method} é o método da requisição. O método retorna um objeto com as seguintes propriedades para fins de requisição XMLHttpRequest, devendo inicialmente povoar o objeto com os valores de formulário e depois chamar o método:
	|Nome|Descrição|
	|url|URL a ser utilizada na requisição|
	|ctype|O '{content-type} a ser informado no cabeçalho, dependendo do método|
	|body|O corpo da requisição, a depender do método|**/
	toSubmit: {
		value: function(action, method) {
			/*-- https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Methods --*/
			/*-- https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form --*/
			method        = String(method).toLowerCase().trim();
			const hasBody = {get: 0, head: 0, post: 1, put: 1, delete: 1, connect: 1, options: 0, trace: 0, patch: 1};
			const check   = new __Type(action);
			const ctype   = {post: "multipart/form-data", get: "application/x-www-form-urlencoded", text: "text/plain"};
			const data    = {
				url:   check.instanceOf("URL") ? action.href : (check.nonempty ? action : ""),
				ctype: hasBody[method] === 1 ? ctype.post : ctype.get,
				body:  hasBody[method] === 1 ? this.toFormData : null
			};
			if (hasBody[method] !== 1) {
				const dataset = new this.constructor(data.url);
				dataset.import(this);
				data.url = data.url.split("?")[0]+"?"+dataset.toSearch;
			}
			return data;
		}
	},







  /**. '{void attach(node input, object devices)}: Atribui o mecanismo de submissão e controle de formulário:
	|Argumento|Descrição|
	|'{input}|Elemento a receber a ferramenta|
	|'{devices}|Objeto contendo os tipos de dispositivos e os atributos CSS vinculados|**/
	attach: function(input, config) {
		if (!(input instanceof HTMLFormElement)) return;
		const send = __Type(config).object ? config : {};
		send.check = typeof send.check === "function" ? send.check : null;
		const data = {send: send};
		__HEAP.attach(input, data, this);
		/*-- construindo o elemento --*/
		input.addEventListener("submit", this);
		input.addEventListener("change", this);
		return;
	},
	/**. '{void detach(node input)}: Remove o mecanismo do elemento de entrada de texto.**/
	detach: function(input) {
		const data = __HEAP.data(input, this);
		if (data === null) return;
		input.removeEventListener("submit", this);
		input.removeEventListener("change", this);
		return;
	},
	/**. '{boolean eligible(node field, object data, boolean submitter)}: Retorna se o campo de formulário é elegível para submissão.**/
	eligible: function(field, data, submitter) {
		const re = submitter === true ? /^(submit|image)$/ : /^(text|password|email|url|tel|search|number|range|date|datetime(\-local)?|month|week|time|checkbox|radio|file|color|hidden|textarea|select)$/;
		return !(field.disabled || !field.form || data.name === "" || !re.test(data.type) || data.value === null);
	},
  /**. '{object attributes(node form, node submit)}: Retorna os dados dos atributos de formulário ou do botão de submissão, ou nulo se inexistente:
	|Propriedade|Tipo|Descrição|
	|'{action}|'{string}|A URL definida no formulário|
	|'{enctype}|'{string}|O tipo de conteúdo de dados|
	|'{method}|'{string}|O método de envio|
	|'{noValidate}|'{boolean}|Se é para verificar validade dos campos|	**/
	attributes: function(form, submit) {
		const isOK = submit instanceof HTMLElement && submit.form === form && (/^(submit|image)$/).test(this.type(submit));
		const data = {action: "formAction", enctype: "formEnctype", method: "formMethod", noValidate: "formNoValidate"};
		for (let i in data)
			data[i] = isOK && submit.hasAttribute(data[i].toLowerCase()) ? submit[data[i]] : (form.hasAttribute(i.toLowerCase()) ? form[i] : null);
		data.noValidate = data.noValidate === null ? false : data.noValidate;
		return data;
	},
	/**. '{node submitter(object ev)}: Retorna o nó de submissão ou nulo.**/
	submitter: function(ev) {
		const re   = /^(submit|image)$/i;
		const list = [ev.submitter, document.activeElement, ev.currentTarget.querySelector("[type=submit], [type=image]")];
		for (let i = 0; i < list.length; i++) {
			if (list[i] && re.test(list[i].type))
				return list[i];
		}
		return null;
	},
	/**. '{void setCustomError(node field, any error)}: Define a mensagem de erro personalizada.**/
	setCustomError: function(field, error) {
		error = error === null || error === undefined || String(error).trim() === "" ? "" : String(error).trim();
		this.customError(field, error);
		return;
  },
	/*
	call:   função a ser chamada após a submit => efetua a requisição
	check:  função a ser chamada a cada interação com o formulário
	  retorna uma string
	    se vazia  => sem erro
	    não vazia => marca o erro

	/**. '{void submit(object ev)}: Disparador ao alterar um campo de formulário.**/
	change: function(ev) {
		const data = __HEAP.data(ev.currentTarget, this);
		if (data !== null && data.send.check) {
			const info = {name: this.name(ev.target), type: this.type(ev.target), value: this.value(ev.target)};
			this.setCustomError(ev.target, data.send.check(info));
		}
		return;
	},
	/**. '{void submit(object ev)}: Disparador ao submeter um formulário.**/
	submit: function(ev) {
		ev.preventDefault();
		const data = __HEAP.data(ev.currentTarget, this);
		if (data === null) return;
		/*-- obter dados do formulário --*/
		const actv = this.submitter(ev);
		const attr = this.attributes(ev.currentTarget, actv);
		const body = new __DataSet();
		let node, info, error, isOK;
		/*-- lendo os campos dos formulários --*/
	  for (let i = 0; i < ev.currentTarget.length; i++) {
			/*-- avaliar elegibilidade --*/
			node = ev.currentTarget[i];
			info = {name: this.name(node), type: this.type(node), value: this.value(node)};
			isOK = this.eligible(node, info, node === actv);
			/*-- avaliar validade personalizada --*/
			if (data.send.check)
				this.setCustomError(node, data.send.check(info));
			/*-- avaliar validade da biblioteca --*/ //FIXME isso não funciona para file?
			if (!this.hasError(node) && info.value === "" && node.value !== "") {
				this.customError(node, this.mainError);
			}
			/*-- adicionando campo --*/
			if (isOK) 	body.append(info.name, info.value);
	  }
	  /*-- checar a validade do formulário --*/
		if (this.hasError(ev.currentTarget)) {
			this.reportError(ev.currentTarget);
			return;
		}
		/*-- efetuar requisição --*/
		const request = Object.assign({}, data.send);
		request.url    = !request.url    ? attr.action : request.url;
		request.method = !request.method ? attr.method : request.url;
		//FIXME body tem que mudar a depender do método
		request.body   = body.toFormData;
		__REQUEST.send(request);
		return;
	},
	/**. '{void handleEvent(object ev)}: Disparador principal do objeto.**/
	handleEvent: function(ev) {
	  return ev.type in this ? this[ev.type](ev) : undefined;
	},
};