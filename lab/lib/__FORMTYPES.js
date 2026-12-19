/**
#3 Tipos de Formulários
	O objeto '{__FORMTYPES} define os tipos de campos de formulário com a respectiva função para obter ou definir o valor (atributo '{value}):
	- Campos numéricos são definidos por números finitos (texto ou numérico) e retornam valores numéricos;
	- Campos de checagem e opção retornam o valor do atributo quando checados ou selecionados, caso contrário nulo;
	- Campos de checagem e opção podem ser definido por valores booleanos para definir o estado da checagem ou seleção;
	- Campos múltiplos podem ser definidos como lista e obtidos como lista quando houver mais de um valor atribuído;
	- Campos de data e tempo são definidos conforme formatos definidos pela biblioteca;
	- O campo '{datetime} aceita qualquer valor de data ou tempo na forma da biblioteca, independente do época;
	- O campo '{file} retorna o objeto '{File}, se simples, e '{FileList}, se múltiplo;
	- Os valores dos campos '{url} e '{email} devem estar no respectivo formato para serem definidos ou retornados;
	- O campo '{color} pode ser definido por um número inteiro, uma lista com os valores RGB (0-255), nessa ordem, ou por um objeto contendo os valores das propriedades '{red}, '{green}, '{blue};
	- Campos com conteúdo inválido retornarão uma string vazia; e
	- Outros elementos retornam ou definem o valor da propriedade ou atributo.
	|Ação|Valor|Campo|Retorno|
	|Definição|Adequado|Valor correspondente|Valor correspondente|
	|Definição|Inadequado|Vazio ou valor padrão|Vazio ou valor padrão|
	|Obtenção|Adequado|Mantém valor|Valor correspondente|
	|Obtenção|Inadequado|Mantém valor|Vazio ou valor padrão|
	|""Tabela contendo o comportamento na definição e obtenção de valores de campos de formulários""|**/
const __FORMTYPES = {
	button:   function(node, value) {return this.text(node, value);},
	reset:    function(node, value) {return this.text(node, value);},
	submit:   function(node, value) {return this.text(node, value);},
	image:    function(node, value) {return this.text(node, value);},
	password: function(node, value) {return this.text(node, value);},
	hidden:   function(node, value) {return this.text(node, value);},
	search:   function(node, value) {return this.text(node, value);},
	tel:      function(node, value) {return this.text(node, value);},
	output:   function(node, value) {return this.text(node, value);},
	textarea: function(node, value) {return this.text(node, value);},
	range:    function(node, value) {return this.number(node, value);},
	meter:    function(node, value) {return this.number(node, value);},
	progress: function(node, value) {return this.number(node, value);},
	checkbox: function(node, value) {return this.radio(node, value);},
	text:     function(node, value) {
		if (value !== undefined) node.value = value;
		return node.value;
	},
	number:   function(node, value) {
		const read = value === undefined;
		const data = new __Type(read ? this.text(node) : value);
		const fail = !data.finite;
		if (!read) this.text(node, fail ? null : data.value);
		return fail ? "" : data.value;
	},
	date:     function(node, value) {
		const read = value === undefined;
		const data = __DATETIME.match(read ? this.text(node) : value);
		const fail = data === null || data.type !== "date";
		if (!read) this.text(node, fail ? null : data.form);
		return fail ? "" : data.form;
	},
	time:     function(node, value) {
		const read = value === undefined;
		const data = __DATETIME.match(read ? this.text(node) : value);
		const fail = data === null || data.type !== "time";
		if (!read) this.text(node, fail ? null : data.form);
		return fail ? "" : data.form;
	},
	month:    function(node, value) {
		const read = value === undefined;
		const data = __DATETIME.match(read ? this.text(node) : value);
		const fail = data === null || data.type !== "month";
		if (!read) this.text(node, fail ? null : data.form);
		return fail ? "" : data.form;
	},
	week:     function(node, value) {
		const read = value === undefined;
		const data = __DATETIME.match(read ? this.text(node) : value);
		const fail = data === null || data.type !== "week";
		if (!read) this.text(node, fail ? null : data.form);
		return fail ? "" : data.form;
	},
	"datetime-local": function(node, value) {
		const read = value === undefined;
		const data = __DATETIME.match(read ? this.text(node) : value);
		const fail = data === null || data.type !== "datetime";
		if (!read) this.text(node, fail ? null : data.form);
		return fail ? "" : data.form;
	},
	datetime: function(node, value) {
		const read = value === undefined;
		const data = __DATETIME.match(read ? this.text(node) : value);
		const fail = data === null;
		if (!read) this.text(node, fail ? null : data.string);
		return fail ? "" : data.string;
	},
	radio: function(node, value) {
		const data = new __Type(value);
		if      (data.boolean)    node.checked = data.value;
		else if (!data.undefined) this.text(node, value);
		return node.checked ? this.text(node) : null;
	},
	option: function(node, value) {
		const data = new __Type(value);
		if      (data.boolean)    node.selected = data.value;
		else if (!data.undefined) this.text(node, value);
		return node.selected ? this.text(node) : null;
	},
	url: function(node, value) {
		const read = value === undefined;
		const data = new __Type(read ? this.text(node) : value);
		let url;
		try      {url = data.instanceOf("URL") ? String(data._input) : String(new URL(data._input));}
		catch(e) {url = null;}
		if (!read) this.text(node, url);
		return url === null ? "" : url;
	},
	color: function(node, value) {
		const data = new __Type(value === undefined ? this.text(node) : value);
		const iso  = /^\s*\#?[0-9a-f]{1,6}\s*$/i;
		/*-- hexadecimal --*/
		if (data.nonempty && iso.test(data._input)) {
			const hex = "#"+("000000"+data._input.replace("#", "").trim()).slice(-6);
			return this.text(node, hex);
		}
		/*-- array --*/
		if (data.array) {
			const hex = data.value.map(function(v,i,a) {
				const num = v !== null && !isNaN(v) && Number.isInteger(Number(v)) && Number(v) >= 0 ? Number(v)%256 : 0;
				return ("00"+num.toString(16)).slice(-2);
			});
			return this.color(node, "#"+hex.slice(0,3).join(""));
		}
		/*-- objeto --*/
		if (data.object) {
			const hex = [data.value.red, data.value.green, data.value.blue];
			return this.color(node, hex);
		}
		/*-- número --*/
		if (data.integer && data >= 0) {
			const hex = Number(data.value)%(0xffffff+1);
			return this.color(node, "#"+hex.toString(16));
		}
		return this.text(node, null);
	},
	file: function(node, value) {
		if (value === null) return this.text(node, null);
		const mult = node.multiple === true;
		const data = node.files;
		const fail = data.length === 0 || (!mult && data.length > 1);
		return fail ? "" : (data.length === 1 ? data[0] : data);
	},
	email:    function(node, value) {
		const read = value === undefined;
		const mult = node.multiple === true;
		const data = read ? this.text(node) : value;
		const mail = (Array.isArray(data) ? data : String(data).split(",")).map(function(v,i,a) {
			const info = new __Type(String(v).trim());
			return info.email ? info._input : null;
		});
		const fail = mail.indexOf(null) >= 0 || (!mult && mail.length > 1);
		if (!read) this.text(node, fail ? null : mail.join(","));
		return fail ? "" : mail.length > 1 ? mail : mail[0];
	},
	select:   function(node, value) {
		const read = value === undefined;
		const mult = node.multiple === true;
		const data = (read ? [] : (Array.isArray(value) ? value : [value])).map(function(v,i,a) {return String(v);});
		for (let i = 0; i < node.length; i++) {
			if (!read)
				node[i].selected = data.indexOf(node[i].value) >= 0;
			else if (node[i].selected)
				data.push(node[i].value);
		}
		const fail = (!mult && data.length > 1) || data.length === 0;
		return read ? (fail ? "" : (data.length > 1 ? data : data[0])) : this.select(node);
	},
};