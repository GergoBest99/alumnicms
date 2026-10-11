async function apiPost(url, body = {}) {
    try 
    {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json"} ,
            body: JSON.stringify(body)
        });

        const result = await response.json();

        return {
            ok: response.ok,
            status: response.status,
            data: result 
        };
    }
    
    catch (err)
    {
        console.error(`API error on POST, URL: ${url}:`, err);
        return {
            ok: false,
            status: 0,
            data: { message: "Hálózati hiba: nem sikerült elérni a szervert." }
        };
    }
}

async function apiGet(url) {
    try
    {
        const response = await fetch(url, {
            method: "GET",
            headers: { "Accept": "application/json" }
        });

        const result = await response.json();

        return {
            ok: response.ok,
            status: response.status,
            data: result
        };
    } 
    
    catch (err)
    {
        console.error(`API error on GET, URL ${url}:`, err);
        return {
            ok: false,
            status: 0,
            data: { message: "Hálózati hiba: nem sikerült elérni a szervert." }
        };
    }
}