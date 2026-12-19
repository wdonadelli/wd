/**
#3 Campos de Formulários
O objeto '{__FORMDATA} define um conjunto de métodos para obter as propriedades de campos de formulário HTML.**/
const __FORMDATA = {
	/**. '{string tag(node node)}: Informa a tag do elemento (minúsculo).**/
	tag: function(node) {return node.tagName.toLowerCase();},
	/**. '{string type(node node)}: Informa o tipo de campo (minúsculo) ou nulo (não formulário).**/
	type: function(node) {
		const tag  = this.tag(node);
		const list = {input: 1, button: 1, textarea: 0, select: 0};
		if (list[tag] === 1) {
			const attr = String(node.getAttribute("type")).toLowerCase();
			const prop = String(node.type).toLowerCase();
			return attr in __FORMTYPES ? attr : (prop in __FORMTYPES ? prop : null);
		}
		return tag in __FORMTYPES ? tag : null;
	},
	/**. '{boolean hasMask(node node)}: Informa se o campo tem máscara nativa.**/
	hasMask: function(node) {
    if (this.type(node) !== null) {
		  const error = "A1!@#$%¨&*()+";
		  const clone = node.cloneNode();
	    	try {clone.value = error;} catch(e) {}
			return clone.value !== error;
		}
		return false;
	},
	/**. '{boolean freeEdit(node node)}: Informa se o elemento possui edição livre (habilitado e sem máscara nativa).**/
	freeEdit: function(node) {
		if (this.type(node) === null) return node.isContentEditable;
		return !(node.readOnly || node.disabled || this.hasMask(node));
	},
	/**. '{boolean nativeKeyClick(node node, string key)}: Informa se o elemento possui clique nativo pela tecla informada.**/
	nativeKeyClick: function(node, key) {
		const bttn = (/^(button|reset|submit|image)$/i).test(this.type(node));
		const link = this.tag(node) === "a" && node.hasAttribute("href")
		return (link && key === "Enter") || (bttn && (key === "Enter" || key === " "));
	},
	/**. '{any value(node node, any value)}: Define ou retorna o valor da propriedade/atributo '{value} do nó de formulário.**/
	value: function(node, value) {
		const type = this.type(node);
		/*-- formulário --*/
		if (type in __FORMTYPES)
			return __FORMTYPES[type](node, value);
		/*-- obter --*/
		if (value === undefined)
			return "value" in node ? node.value : node.getAttribute("value");
		/*-- definir --*/
		if ("value" in node)
			node.value = value;
		else
			node.setAttribute("value", value);
		return this.value(node);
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
	/**. '{object field(node field, boolean force)}: Retorna os dados ('{name, type, value, label}) do campo de formulário ou nulo caso não possa ser submetido, exceto se '{force} for verdadeiro.**/
  field: function(field, force) {
    const types = /^(text|password|email|url|tel|search|number|range|date|datetime(\-local)?|month|week|time|checkbox|radio|file|color|hidden|textarea|select)$/;
    const data = {
      name:  "name" in field ? String(field.name).trim() : null,
	    type:  this.type(field),
	    value: this.value(field),
	    label: this.label(field),
    };
    const send = !(data.name === null || data.type === null || !types.test(data.type) || data.value === null || field.disabled);
    return send || force === true ? data : null;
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
		const err = typeof check === "function" ? check(field) : "";
		const ok  = err === null || err === undefined || String(err).trim() === "";
		this.customError(field, ok ? "" : String(err).trim());
		return !ok;
	},
	/**. '{string mainError}: Retorna uma mensagem de texto padrão para erro de formulário.**/
	get mainError() {
		return __HTML("input", {pattern: "[0-9]", value: "ABC", lang: __LANG.value.join(" ")}).validationMessage.replace("[0-9]", "");
	},














































//==============================================================================
//Fazer o mesmo que foi feito com o __DEVICE
//==============================================================================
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

	/**. '{object dataset(node form, node submit, function check)}: Checa o valor dos campos e retorna o dados do formulário para submissão (ver '{__DataSet})**/
	dataset: function(form, submit, check) {
	  const data = new __DataSet();
	  for (let i = 0; i < form.length; i++) {
	    let force = form[i] === submit && (/^(image|submit)/).test(this.type(form[i]));
	    let field = this.field(form[i], force);
	    /*-- descartando elementos que não serão submetidos --*/
	    if (field === null || (force && field.name === "")) continue;
	    /*-- checando se há erro --*/
	    this.checkError(form[i], check);
	    data.append(field.name, field.value)
	  }
	  return data;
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
		const data = {config: __Type(config).object ? config : {}};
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


	/*
	call:   função a ser chamada após a submit => efetua a requisição
	check:  função a ser chamada a cada interação com o formulário
	  retorna uma string
	    se vazia  => sem erro
	    não vazia => marca o erro

  /**. '{void submit(object ev)}: Disparador ao alterar um campo de formulário.**/
  change: function(ev) {
    const data  = __HEAP.data(ev.currentTarget, this);
    if (data !== null) this.checkError(ev.target, data.config.check);
	  return;
  },


  /**. '{void submit(object ev)}: Disparador ao submeter um formulário.**/
	submit: function(ev) {
	  ev.preventDefault();
	  const data = __HEAP.data(ev.currentTarget, this);
	  if (data === null) return;
	  /*-- obter dados do formulário --*/
	  const actv = ev.submitter || document.activeElement || null;
	  const attr = this.attributes(ev.currentTarget, actv);
	  const form = this.dataset(ev.currentTarget, actv, data.config.check);
	  /*-- checar validade do formulário --*/
	  if (!ev.currentTarget.checkValidity()) {
	    ev.currentTarget.reportValidity();
	    return;
	  }
		/*-- efetuar requisição --*/
		const request = Object.assign({}, data.config);
		request.url    = !request.url    ? attr.action : request.url;
		request.method = !request.method ? attr.method : request.url;
		__REQUEST.send(request);
		return;
	},
	/**. '{void handleEvent(object ev)}: Disparador principal do objeto.**/
	handleEvent: function(ev) {
	  return ev.type in this ? this[ev.type](ev) : undefined;
	},
};