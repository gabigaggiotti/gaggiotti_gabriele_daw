document.getElementById('btnClima').addEventListener('click', function() {
    const ciudadInput = document.getElementById('ciudad').value.trim();
    const estadoDiv = document.getElementById('estado');
    const resultadoDiv = document.getElementById('resultado');
    
    if (ciudadInput === '') {
        estadoDiv.textContent = 'Por favor, escriba una ciudad.';
        resultadoDiv.classList.add('oculto');
        return;
    }
    
    // Configurar estado inicial de consulta
    estadoDiv.textContent = 'Consultando...';
    resultadoDiv.classList.add('oculto');
    
    const urlGeo = 'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(ciudadInput) + '&count=1';
    
    // Primera petición: Geocodificación
    fetch(urlGeo)
        .then(function(respuestaGeo) {
            if (respuestaGeo.ok === false) {
                throw new Error('Error en el servicio de geocodificación.');
            }
            return respuestaGeo.json();
        })
        .then(function(dataGeo) {
            // Validar si results está vacío o no existe
            if (!dataGeo.results || dataGeo.results.length === 0) {
                estadoDiv.textContent = 'Ciudad no encontrada';
                return; // Detiene la ejecución
            }
            
            const ciudadData = dataGeo.results[0];
            const lat = ciudadData.latitude;
            const lon = ciudadData.longitude;
            const nombreCiudad = ciudadData.name;
            
            const urlClima = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true';
            
            // Segunda petición: Clima actual usando los datos obtenidos
            return fetch(urlClima)
                .then(function(respuestaClima) {
                    if (respuestaClima.ok === false) {
                        throw new Error('Error al obtener los datos del clima.');
                    }
                    return respuestaClima.json();
                })
                .then(function(dataClima) {
                    const climaActual = dataClima.current_weather;
                    
                    // Mostrar en pantalla los datos solicitados
                    document.getElementById('resCiudad').textContent = nombreCiudad;
                    document.getElementById('resTemp').textContent = climaActual.temperature;
                    document.getElementById('resViento').textContent = climaActual.windspeed;
                    document.getElementById('resCodigo').textContent = climaActual.weathercode;
                    
                    // Limpiar estado y mostrar card de resultados
                    estadoDiv.textContent = '';
                    resultadoDiv.classList.remove('oculto');
                });
        })
        .catch(function(error) {
            // Manejo de errores descriptivos (red o fallas de respuesta)
            estadoDiv.textContent = 'Hubo un problema: ' + error.message;
            resultadoDiv.classList.add('oculto');
        });
});
