/**
#3 Campos de Formulários
	O objeto '{__FORMDATA} tem por objetivo redefinir o comportamento padrão ao submeter um formulário HTML e vinculá-lo a uma requisição:
	- Ao ser submetido, o comportamento padrão será interrompido (a paǵina não será recarregada);
	- A definição quanto aos valores dos campos de formulário segue as regras da biblioteca (ver '{__FORMTYPES});
	- Um conjunto de propriedades definirá o comportamento da requisição conforme estabelecido para o método '{send} do objeto '{__REQUEST};
	- Se alguma propriedade chave não for definida, será utilizado o atributo proveniente do formulário;
	- Será possível atribuir o método opcional '{check} às propriedades para análisar de forma personalizada a validade do campo;
	- As validações nativas permanecerão ativas, exceto se bloqueadas na construção do formulário;
	- A validade personalizada do campo será chamada a cada mudança de valor do campo e ao submeter o formulário;
	- A função de chegagem receberá como argumento um objeto cotendo os dados do campo (tipo, nome, valor e campo) ('{type, name, value, field});
	- Se a função identificar valor inválido, deverá retornar uma frase explicativa para vinculá-la ao campo;
	- Se a função não identificar valor inválido, deverá retornar uma '{string} vazia;
	- Para ser elegível, o campo deve ser elegível nativamente;
	- Para ser elegível, o campo não pode estar desabilitado;
	- Para ser elegível, o nome do campo (atributo '{name}) não pode ser vazio;
	- Para ser elegível, os campos '{radio} e '{checkbox} devem estar selecionados/checados;
	- Para ser elegível, o formulário não pode conter campos inválidos, seja customizado ou nativo;e
	- campos sem validade nativa, poderão ser invalidados pela biblioteca.**/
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
	/**. '{any value(node node, any value)}: Define ou retorna o valor da propriedade/atributo '{value} do nó conforme objeto '{__FORMTYPES}.**/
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
	/**. '{string label(node node)}: Retorna o primeiro rótulo atrelado ao nó conforme atributos '{labels}, '{aria-labelledby} e '{aria-label}.**/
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
  /**. '{void attach(node form, object devices)}: Atribui o mecanismo de controle, submissão e requisição a partir de um formulário HTML:
	|Argumento|Descrição|
	|'{form}|Formaulário HTML a receber a ferramenta|
	|'{config}|Propriedades para a checagem e requisição|**/
	attach: function(form, config) {
		if (!(form instanceof HTMLFormElement)) return;
		const send = __Type(config).object ? config : {};
		send.check = typeof send.check === "function" ? send.check : null;
		const data = {send: send};
		__HEAP.attach(form, data, this);
		/*-- construindo o elemento --*/
		form.addEventListener("submit", this);
		form.addEventListener("change", this);
		return;
	},
	/**. '{void detach(node form)}: Remove o mecanismo do formulário.**/
	detach: function(form) {
		const data = __HEAP.data(form, this);
		if (data === null) return;
		form.removeEventListener("submit", this);
		form.removeEventListener("change", this);
		return;
	},
	/**. '{boolean eligible(object data, boolean submitter)}: Recebe os dados do campo e retorna se está elegível para submissão.**/
	eligible: function(data, submitter) {
		const re = submitter === true ? /^(submit|image)$/ : /^(text|password|email|url|tel|search|number|range|date|datetime(\-local)?|month|week|time|checkbox|radio|file|color|hidden|textarea|select)$/;
		return !(data.field.disabled || !data.field.form || data.name === "" || !re.test(data.type) || data.value === null);
	},
  /**. '{object attributes(node form, node submit)}: Retorna os dados dos atributos de formulário ou do botão de submissão:
  |Argumento|Descrição|
  |'{form}|Formulário submetido|
  |'{submit}|Botão utilizado para submeter o fomulário|
  . Quanto ao retorno:
	|Atributo|Tipo|Descrição|
	|'{action}|'{string}|A URL definida no formulário|
	|'{enctype}|'{string}|O tipo de conteúdo de dados|
	|'{method}|'{string}|O método de envio|
	|'{noValidate}|'{boolean}|Se é para verificar validade dos campos|	**/
	attributes: function(form, submit) {
		const attr = {action: "formAction", enctype: "formEnctype", method: "formMethod", noValidate: "formNoValidate"};
		for (let i in attr)
			attr[i] = submit && submit.hasAttribute(attr[i].toLowerCase()) ? submit[attr[i]] : form[i];
		return attr;
	},
	/**. '{node submitter(object ev)}: Retorna o nó de submissão (evento, elemento ativo ou primeiro botão do formulário) ou nulo.**/
	submitter: function(ev) {
		const re   = /^(submit|image)$/i;
		const list = [ev.submitter, document.activeElement, ev.currentTarget.querySelector("[type=submit], [type=image]")];
		for (let i = 0; i < list.length; i++) {
			if (list[i] && re.test(list[i].type) && list[i].form === ev.currentTarget)
				return list[i];
		}
		return null;
	},
	/**. '{void dataset(object config, object dataset)}: Recebe os dados da requisição ('{config}) e dos a{campos}[href="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form" target="_blank"] de formulário ('{dataset}) para estabelecer o a{forma}[href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods" target="_blank"] de envio dos dados redefinindo o dados iniciais da requisição.**/
  dataset: function(config, dataset) {
			const body   = {get: 0, query: 1, head: 0, post: 1, put: 1, delete: 0, connect: 0, options: 0, trace: 0, patch: 1};
			const method = String(config.method).toLowerCase().trim();
			const action = config.url.toString();
			const driver = method in body ? body[method] : body.get;
			const adjust = dataset.toForm;
			config.url   = driver === 0 ? config.url.split("?")[0]+"?"+adjust.toSearch : config.url;
			config.body  = driver === 1 ? adjust.toFormData : null;
			console.log(config.url, config.body)
			return;
  },
	/**. '{void submit(object ev)}: Disparador ao alterar um campo de formulário para verificar sua validade.**/
	change: function(ev) {
		const data = __HEAP.data(ev.currentTarget, this);
		if (data !== null) {
			const info = {name: this.name(ev.target), type: this.type(ev.target), value: this.value(ev.target), field: ev.target};
			this.customError(ev.target, data.send.check ? data.send.check(info) : "");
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
			info = {name: this.name(node), type: this.type(node), value: this.value(node), field: node};
			isOK = this.eligible(info, node === actv);
			/*-- checar a validade do campo --*/
			this.customError(node, data.send.check ? data.send.check(info) : "");
			if (!this.hasError(node) && info.value === "" && node.value !== "")
				this.customError(node, this.mainError);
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
		this.dataset(request, body);
		__REQUEST.send(request);
		return;
	},
	/**. '{void handleEvent(object ev)}: Disparador principal do objeto.**/
	handleEvent: function(ev) {
	  return ev.type in this ? this[ev.type](ev) : undefined;
	},
};