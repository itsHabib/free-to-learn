
    self.onmessage = ({data, ports}) => {
      const reply = ports[0].postMessage.bind(ports[0]);
      try {
        const fn = new Function(data.signature, '"use strict";\n' + data.body);
        for (const args of data.inputs) {
          const value = fn(...args);
          let result = null;
          if (typeof value === 'boolean' || typeof value === 'number') result = value;
          if (typeof value === 'string') result = value.slice(0, 120);
          reply({value: result});
        }
      } catch (error) {
        reply({error: String(error && error.message || error).slice(0, 160)});
      }
    };
  