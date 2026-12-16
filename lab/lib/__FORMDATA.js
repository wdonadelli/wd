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
	/**. '{string label(node node)}: Retorna o rótulo associado ao elemento.**/
	label: function(node) {
    if (node.labels && node.labels.length > 0)
      return Array.from(node.labels).map(function(v,i,a) {return v.textContent.trim();}).join(" ");
    if (node.hasAttribute("aria-labelledby"))
      return node.getAttribute("aria-labelledby").trim().split(/\s+/).map(function(v,i,a) {
        return document.getElementById(v).textContent.trim();
      }).join(" ");
    return (node.hasAttribute("aria-label") ? node.getAttribute("aria-label") : node.textContent).trim();
	},
  /**. '{boolean checkError(node field)}: Informa se o campo de formulário possui erro.**/
  checkError: function(field) {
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
    if (this.checkError(field)) {
      ("reportValidity" in field ? field.reportValidity() : alert(this.customError(field)));
      field.focus();
    }
    return;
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
  /**. '{object dataset(node form, node submit)}: Retorna o conjunto de dados do formulário para submissão (ver '{__DataSet})**/
	dataset: function(form, submit) {
	  const data = new __DataSet();
	  const send = /^(text|password|email|url|tel|search|number|range|date|datetime(\-local)?|month|week|time|checkbox|radio|file|color|hidden|textarea|select)$/;
	  for (let i = 0; i < form.length; i++) {
	    let name  = form[i].name.trim();
	    let type  = this.type(form[i]);
	    let value = this.value(form[i]);
	    let invk  = (/^(image|submit)/).test(type) && form[i] === submit;
	    if (name === "" || value === null || form[i].disabled)    continue;
	    if (!invk && !send.test(type)) continue;
	    data.append(name, value);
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
	attach: function(input, request) {
		if (!(input instanceof HTMLFormElement)) return;
		const data = {request: __Type(request).object ? request : {}};
		__HEAP.attach(input, data, this);
		/*-- construindo o elemento --*/
		input.addEventListener("submit", this);
		input.addEventListener("input", this);
		return;
	},
	/**. '{void detach(node input)}: Remove o mecanismo do elemento de entrada de texto.**/
	detach: function(input) {
		if (__HEAP.data(input, this) === null) return;
		const data = __HEAP.data(input, this);
		input.removeEventListener("submit", this);
		input.removeEventListener("input", this);
		return;
	},


	/*
	submit: função a ser chamada após sucesso na submissão
	call:   função a ser chamada após a submit => efetua a requisição
	check:  função a ser chamada a cada interação com o formulário
	  retorna uma string
	    se vazia  => sem erro
	    não vazia => marca o erro





  /**. '{void submit(object ev)}: Disparador ao submeter um formulário.**/
	submit: function(ev) {
	  ev.preventDefault();
	  /*-- checar validade dos campos --*/

	  /*-- checar validade do formulário --*/
	  if (!ev.currentTarget.checkValidity()) {
	    ev.currentTarget.reportValidity();
	    return;
	  }
	  /*-- capturar dados dos campos --*/








	  const attr = this.attributes(ev.target, ev.submitter || document.activeElement || null);
	  const data = this.dataset(ev.target, ev.submitter || document.activeElement || null)
	  console.log({attr: attr, data: data, POST: data.toFormData, GET: data.toURLSearchParams.toString()});

	  return;
	},
	/**. '{void input(object ev)}: Disparador para avaliar erro em campos de formulários.**/
	input: function(ev) {
	  console.log(ev, ev.currentTarget);


	},
	/**. '{void handleEvent(object ev)}: Disparador principal do objeto.**/
	handleEvent: function(ev) {
	  return ev.type in this ? this[ev.type](ev) : undefined;
	},
















};
