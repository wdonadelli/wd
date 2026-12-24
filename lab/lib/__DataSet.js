/**
#3 Gestão de Dados
O constructor '{__DataSet} tem o objetivo de gerir conjunto de dados repassados como argumento.**/
function __DataSet(input) {
	if (!(this instanceof __DataSet))	return new __DataSet(input);
	Object.defineProperties(this, {_data: {value: [], configurable: true}});
	this.import(input);
}

Object.defineProperties(__DataSet.prototype, {
	constructor: {value: __DataSet},
	[Symbol.iterator]: {value: function*() {for (let v of this._data) yield [v.name, v.value];}},
	entries:           {value: function*() {for (let v of this._data) yield [v.name, v.value];}},
	keys:              {value: function*() {for (let v of this.entries()) yield v[0];}},
	values:            {value: function*() {for (let v of this.entries()) yield v[1];}},
	/**. '{self import(any input)}: Incorpora o conjunto de dados de '{input} para o objeto podendo ser:
	- string no a{formato}[href="https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/getAllResponseHeaders" target="_blank"] "name: value\r\n";
	- objeto;
	- array;
	- instância de a{Headers}[href="https://developer.mozilla.org/en-US/docs/Web/API/Headers/Headers" target="_blank"];
	- instância de a{FormData}[href="https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData" target="_blank"];
	- instância de a{URLSearchParams}[href="https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams/URLSearchParams" target="_blank"]; ou
	- instância de a{Map}[href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/Map" target="_blank"]; ou
	- instância do próprio '{__DataSet}.**/
	import: {
		value: function(input) {
			const self   = this;
			const header = /^([a-zA-Z\-]+\:\s+.*?(\r\n))+$/;
			const search = /^([^?]+\?|\?)?([^=]+\=(\&?|[^&]+\&?))+(\#.*)?$/;
			/*-- string header => name: value\r\n --*/
			if (header.test(input)) {
				input.trim().split("\r\n").forEach(function(v,i,a) {
					const find = v.match(/^([a-zA-Z\-]+)\:\s+(.*)$/);
					this.append(find[1].trim(), find[2].trim());
				}, this);
				return;
			}
			/*-- string search => ?name=value& --*/
			if (search.test(input)) {
				input.split("?").slice(-1)[0].trim().replace(/\#.*$/, "").split("&").forEach(function(v,i,a) {
					const find = v.match(/^([^=]+)\=(.*)$/);
					this.append(find[1].trim(), find[2].trim());
				}, this);
				return;
			}
			/*-- instância de URL --*/
			if (window.URL && input instanceof URL) {
				return this.import(input.search);
			}
			/*-- instância de Headers --*/
			if (window.Headers && input instanceof Headers) {
				input.forEach(function (value,name,data) {self.append(name, value);});
				return;
			}
			/*-- instância de URLSearchParams --*/
			if (window.URLSearchParams && input instanceof URLSearchParams) {
				input.forEach(function (value,name,data) {self.append(name, value);});
				return;
			}
			/*-- instância de FormData --*/
			if (window.FormData && input instanceof FormData) {
				for (const data of input.entries()) {this.append(data[0], data[1]);}
				return;
			}
			/*-- instância de Map --*/
			if (window.Map && input instanceof Map) {
				input.forEach(function (value,name,data) {self.append(name, value);});
				return;
			}
			/*-- instância de __DataSet --*/
			if (input instanceof __DataSet) {
				input.forEach(function (value,name,data) {self.append(name, value);});
				return;
			}
			/*-- JS Array --*/
			if (Array.isArray(input)) {
				input.forEach(function (value,name,data) {self.append(name, value);});
				return;
			}
			/*-- JS Objeto (ficar por último) --*/
			if (__Type(input).object) {
				for (let name in input) this.append(name, input[name]);
				return;
			}
			return;
		}
	},
	/**. '{self append(any name, any value)}: Acrescenta um valor ('{value}) vinculado a um identificador ('{name}).**/
	append: {
		value: function(name, value) {
			this._data.push({name: name, value: value});
			return this;
		}
	},
	/**. '{self delete(any name)}: Remove todos os valores associados ao indentificador '{name}.**/
	delete: {
		value: function(name) {
			Object.defineProperty(this, "_data", {writable: true});
			this._data = this._data.filter(function(v,i,a) {return v.name !== name;});
			Object.defineProperty(this, "_data", {writable: false});
			return this;
		}
	},
	/**. '{array getAll(any name)}: Retorna uma lista de valores identificados por '{name}.**/
	getAll: {
		value: function(name) {
			return this._data.reduce(function(data,v,i,a) {
				if (v.name === name) data.push(v.value);
				return data;
			}, []);
		}
	},
	/**. '{any get(any name)}: Retorna o valor do primeiro identificador '{name} localizado ou indefinido.**/
	get: {value: function(name) {return this.getAll(name)[0];}},
	/**. '{self set(any name, any value)}: Redefine todos os identificadores '{name} com o valor '{value}.**/
	set: {value: function(name, value) {return this.delete(name).append(name, value);}},
	/**. '{boolean has(any name)}: Retorna verdadeiro se o identificador '{name} existir.**/
	has: {value: function(name) {return this.getAll(name).length > 0;}},
	/**. '{integer size}: Retorna um objeto representativo e não utilizável dos dados.**/
	size: {get: function() {return this._data.length;}},
	/**. '{self forEach(function' callback, object self)}: Chama '{caller} para cada item, repassando o valor e o nome de cada dado como argumentos.**/
	forEach: {
		value: function(callback, self) {
			if (typeof callback === "function")
				this._data.slice().forEach(function(v,i,a) {return callback(v.value, v.name,a);}, self);
			return this;
		}
	},
	/**. '{object toObject}: Converte o conjunto de dados em um objeto com b{sobreposição de identificadores}.**/
	toObject: {
		get: function() {
			return this._data.reduce(function(data,v,i,a) {
				data[v.name] = v.value;
				return data;
			}, Object.create(null));
		}
	},
	/**. '{object toMap}: Converte o conjunto de dados em um Mapa com b{sobreposição de identificadores}.**/
	toMap: {
		get: function() {
			return this._data.reduce(function(data,v,i,a) {
				data.set(v.name, v.value);
				return data;
			}, new Map());
		}
	},
	/**. '{object toListObject}: Converte o conjunto de dados em um objeto organizado por nome e listas de valores correspondentes.**/
	toListObject: {
		get: function() {
			return this._data.reduce(function(data,v,i,a) {
				data[v.name] = !Array.isArray(data[v.name]) ? [v.value] : data[v.name].concat([v.value]);
				return data;
			}, Object.create(null));
		}
	},
	/**. '{object toObjectHeaders}: Converte o conjunto de dados em um objeto organizado em strings com valores separador por ", ".**/
	toObjectHeaders: {
		get: function() {
			return this._data.reduce(function(data,v,i,a) {
				const name = String(v.name).toLowerCase();
				data[name] = !Array.isArray(data[name]) ? [v.value] : data[name].concat([v.value]);
				return data;
			}, Object.create(null));
		}
	},
	/**. '{string toStringHeaders}: Converte o conjunto de dados em uma string com dados separados por "\r\n" e nome e valor separados por ": ".**/
	toStringHeaders: {
		get: function() {
			const data = [];
			const list = this.toObjectHeaders;
			for (let i in list) data.push(`${i}: ${list[i].join(", ")}\r\n`);
			return data.join("");
		}
	},
	/**. '{object toHeaders}: Converte o conjunto de dados em um objeto '{Headers} ou conforme método '{toObjectHeaders}.**/
	toHeaders: {
		get: function() {
			return window.Headers ? this._data.reduce(function(data,v,i,a) {
				data.append(v.name, v.value);
				return data;
			}, new Headers()) : this.toObjectHeaders;
		}
	},
	/**. '{string toSearch}: Converte o conjunto de dados em uma string com itens separados por &{amp}.**/
	toSearch: {
		get: function() {
			return this._data.reduce(function(data,v,i,a) {
				const name  = encodeURIComponent(v.name)
				const value = encodeURIComponent(v.value instanceof File || v.value instanceof Blob ? v.value.name : v.value);
				data.push(`${name}=${value}`);
				return data;
			}, []).join("&");
		}
	},
	/**. '{object toURLSearchParams}: Converte o conjunto de dados em um objeto '{URLSearchParams} ou conforme método '{toSearch}.**/
	toURLSearchParams: {
		get: function() {
			return window.URLSearchParams ? this._data.reduce(function(data,v,i,a) {
				data.append(v.name, v.value);
				return data;
			}, new URLSearchParams()) : this.toSearch;
		}
	},
	/**. '{object toFormData}: Converte o conjunto de dados em um objeto '{FormData} ou conforme método '{toURLSearchParams}.**/
	toFormData: {
		get: function() {
			return window.FormData ? this._data.reduce(function(data,v,i,a) {
				data.append(v.name, v.value);
				return data;
			}, new FormData()) : this.toURLSearchParams;
		}
	},
	/**. '{object toForm}: Retorna uma instância de '{__DataSet} readaptada para enviar dados via submissão de formulário.**/
	toForm: {
		get: function() {
			/*-- obter listagem --*/
			const list = this._data.reduce(function(data,v,i,a) {
				const name  = v.name.replace(/\[\]$/, "");
				const value = Array.isArray(v.value) ? v.value : [v.value];
				data[name]  = (name in data ? data[name] : []).concat(value);
				return data;
			}, Object.create(null));
			/*-- criar novo conjunto de dados --*/
			const data = new this.constructor();
			for (let name in list) {
				for (let i = 0; i < list[name].length; i++)
					data.append(name + (list[name].length > 1 ? "[]" : ""), list[name][i]);
			}
			return data;
		}
	},
	/**. '{object valueOf()}: Retorna a quantidade de identificadores do conjunto de dados.**/
	valueOf: {
		value: function() {
			const list = this.toListObject;
			let n = 0;
			for (let i in list) n++;
			return n;
		}
	},
	/**. '{string toString()}: Retorna uma representação dos dados em string.**/
	toString: {
		value: function() {
			return this._data.map(function(v,i,a) {	return `${v.name}: ${v.value};`;}).join("\n");
		}
	},
});