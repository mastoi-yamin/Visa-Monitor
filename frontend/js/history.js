async function loadHistory() {
  const response = await fetch("/api/history");

  const data = await response.json();

  const container = document.getElementById("history");

  container.innerHTML = "";

  data.forEach((item) => {
    container.innerHTML += `
<div class="card">

<h3>
${item.type}
</h3>

<p>
${item.message}
</p>

</div>
`;
  });
}

loadHistory();
