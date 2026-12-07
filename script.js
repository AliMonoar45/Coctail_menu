let selectedDrinks = [];
let currentDrinks = [];

window.onload = function () {
  loadDrinks("https://www.thecocktaildb.com/api/json/v1/1/search.php?s=a");
};

document
  .getElementById("search-input")
  .addEventListener("keyup", function (event) {
    if (event.key === "Enter") {
      searchDrinks();
    }
  });

function searchDrinks() {
  const searchText = document.getElementById("search-input").value.trim();
  const url = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${searchText}`;
  loadDrinks(url);
}

function loadDrinks(url) {
  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      const container = document.getElementById("drinks-container");
      const notFoundDiv = document.getElementById("not-found");

      if (!data.drinks) {
        currentDrinks = [];
        container.innerHTML = "";
        notFoundDiv.classList.remove("d-none");
        return;
      }

      notFoundDiv.classList.add("d-none");
      currentDrinks = data.drinks;
      displayDrinks(currentDrinks);
    })
    .catch((err) => console.error("Error fetching drinks:", err));
}

function displayDrinks(drinks) {
  const container = document.getElementById("drinks-container");
  container.innerHTML = "";

  drinks.forEach((drink) => {
    const instructions = drink.strInstructions
      ? drink.strInstructions.slice(0, 15) + "..."
      : "No instructions";

    const isSelected = selectedDrinks.some(
      (item) => item.idDrink === drink.idDrink,
    );

    const col = document.createElement("div");
    col.className = "col";

    col.innerHTML = `
          <div class="card h-100 shadow-sm">
            <img
              src="${drink.strDrinkThumb}"
              class="card-img-top drink-img"
              alt="${drink.strDrink}"
              onerror="this.src='https://placehold.co/300x200?text=No+Image'"
            />
            <div class="card-body d-flex flex-column">
              <h5 class="card-title fw-bold">${drink.strDrink}</h5>
              <p class="card-text mb-1"><strong>Category:</strong> ${drink.strCategory}</p>
              <p class="card-text text-muted small mb-3"><strong>Instructions:</strong> ${instructions}</p>

              <div class="mt-auto d-flex justify-content-between gap-2">
                <button
                  class="btn btn-sm ${isSelected ? "btn-secondary" : "btn-outline-primary"} flex-grow-1"
                  onclick="addToGroup('${drink.idDrink}', '${drink.strDrink.replace(/'/g, "\\'")}', '${drink.strDrinkThumb}')"
                  ${isSelected ? "disabled" : ""}
                >
                  ${isSelected ? "Already Selected" : "Add to Group"}
                </button>
                <button
                  class="btn btn-sm btn-outline-success"
                  onclick="showDetails('${drink.idDrink}')"
                >
                  Details
                </button>
              </div>
            </div>
          </div>
        `;

    container.appendChild(col);
  });
}

function addToGroup(id, name, img) {
  if (selectedDrinks.some((item) => item.idDrink === id)) {
    return;
  }

  if (selectedDrinks.length >= 7) {
    alert("You cannot add more than 7 drinks to a group!");
    return;
  }

  selectedDrinks.push({
    idDrink: id,
    strDrink: name,
    strDrinkThumb: img,
  });

  updateGroupUI();

  displayDrinks(currentDrinks);
}

function updateGroupUI() {
  document.getElementById("total-count").innerText = selectedDrinks.length;

  const groupList = document.getElementById("group-list");
  groupList.innerHTML = "";

  selectedDrinks.forEach((drink, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
          <td class="fw-bold">${index + 1}</td>
          <td>
            <img
              src="${drink.strDrinkThumb}"
              alt="${drink.strDrink}"
              class="cart-img"
              onerror="this.src='https://placehold.co/40x40?text=Img'"
            />
          </td>
          <td class="fw-semibold">${drink.strDrink}</td>
        `;
    groupList.appendChild(row);
  });
}

function showDetails(drinkId) {
  fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${drinkId}`)
    .then((res) => res.json())
    .then((data) => {
      const drink = data.drinks[0];

      let ingredients = [];
      for (let i = 1; i <= 15; i++) {
        const ing = drink[`strIngredient${i}`];
        if (ing) {
          ingredients.push(ing);
        }
      }

      document.getElementById("modal-drink-name").innerText = drink.strDrink;
      document.getElementById("modal-body-content").innerHTML = `
            <img
              src="${drink.strDrinkThumb}"
              alt="${drink.strDrink}"
              class="img-fluid rounded mb-3 w-100"
              style="max-height: 250px; object-fit: cover;"
              onerror="this.src='https://placehold.co/400x250?text=No+Image'"
            />
            <p class="mb-2"><strong>1. Drink Name:</strong> ${drink.strDrink}</p>
            <p class="mb-2"><strong>2. Category:</strong> ${drink.strCategory}</p>
            <p class="mb-2"><strong>3. Alcoholic Type:</strong> ${drink.strAlcoholic}</p>
            <p class="mb-2"><strong>4. Glass Type:</strong> ${drink.strGlass}</p>
            <p class="mb-2"><strong>5. Ingredients:</strong> ${ingredients.join(", ")}</p>
            <p class="mb-0"><strong>6. Instructions:</strong> ${drink.strInstructions}</p>
          `;

      const modal = new bootstrap.Modal(
        document.getElementById("detailsModal"),
      );
      modal.show();
    })
    .catch((err) => console.error("Error loading details:", err));
}
