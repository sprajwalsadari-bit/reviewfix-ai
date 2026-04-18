async function test() {
  try {
    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: [{ role: 'user', content: 'Generate a JSON array of 1 object {"test": true}. IMPORTANT: Return ONLY a valid JSON object or JSON array.' }],
        jsonMode: true,
        seed: 42
      })
    });
    console.log(res.status, res.statusText);
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Error:", e);
  }
}
test();
