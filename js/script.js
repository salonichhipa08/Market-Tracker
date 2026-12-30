const coinTableBody = document.getElementById("coinTableBody");

const coinCount = document.getElementById("coinCount");

const watchlistCount = document.getElementById("watchlistCount");

const refreshBtn = document.getElementById("refreshBtn");

const retryBtn = document.getElementById("retryBtn");

const loadingState = document.getElementById("loadingState");

const errorState = document.getElementById("errorState");

const emptyState = document.getElementById("emptyState");

const errorMessage = document.getElementById("errorMessage");

const searchInput = document.getElementById("searchInput");

const sortSelect = document.getElementById("sortSelect");
const overviewBtn = document.getElementById("overviewBtn");
const watchlistBtn = document.getElementById("watchlistBtn");

const coinModal = document.getElementById("coinModal");
const priceChart = document.getElementById("priceChart");
const chartRangeButtons = document.querySelectorAll(".chart-range");

let selectedChartDays = 7;
let currentChartPrices = [];
let currentCoinId = null;
const startPrice = document.getElementById("startPrice");
const currentPrice = document.getElementById("currentPrice");
const sevenDayChange = document.getElementById("sevenDayChange");
const chartChangeLabel = document.getElementById("chartChangeLabel");
const closeModal = document.getElementById("closeModal");
const detailLoading = document.getElementById("detailLoading");
const detailError = document.getElementById("detailError");
const coinDetailContent = document.getElementById("coinDetailContent");



let coins = [];
let searchResults = null;
let searchTimer;

let extraCoins = [];

let watchlist = JSON.parse(
    localStorage.getItem("cryptoWatchlist") || "[]"
);

let isWatchlistView = false;

const API_URL =
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&order=market_cap_desc&per_page=20&page=1&sparkline=false&price_change_percentage=24h";




function formatCurrency(value) {

    if (value === null || value === undefined) {
        return "N/A";
    }

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(value);

}



function formatNumber(value) {

    if (value === null || value === undefined) {
        return "N/A";
    }

    return new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 0
    }).format(value);

}




function showLoading() {

    loadingState.classList.remove("hidden");

    errorState.classList.add("hidden");

    emptyState.classList.add("hidden");

    coinTableBody.innerHTML = "";

}




function showError(message) {

    loadingState.classList.add("hidden");

    emptyState.classList.add("hidden");

    errorState.classList.remove("hidden");

    errorMessage.textContent = message;

}




async function fetchCoins() {

    showLoading();

    refreshBtn.disabled = true;

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {

            throw new Error(
                `API Error: ${response.status} - ${response.statusText}`
            );

        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {

            throw new Error("No cryptocurrency data received.");

        }

        coins = data;


const missingWatchlistIds = watchlist.filter(id =>
    !coins.some(coin => coin.id === id) &&
    !extraCoins.some(coin => coin.id === id)
);

if (missingWatchlistIds.length > 0) {
    try {
        const watchlistResponse = await fetch(
            `https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&ids=${encodeURIComponent(missingWatchlistIds.join(","))}&sparkline=false&price_change_percentage=24h`
        );

        if (!watchlistResponse.ok) {
            throw new Error("Unable to restore saved coins");
        }

        const savedCoins = await watchlistResponse.json();
        extraCoins = [...extraCoins, ...savedCoins];

    } catch (watchlistError) {
        console.error("Watchlist restore error:", watchlistError);
    }
}


       updateCoinList();

        coinCount.textContent = coins.length;

        watchlistCount.textContent = watchlist.length;

        loadingState.classList.add("hidden");

        errorState.classList.add("hidden");

        emptyState.classList.add("hidden");

        console.log("Cryptocurrency data loaded successfully!");

    }

    catch (error) {

        console.error("Failed to fetch cryptocurrency data:", error);

        showError(
            "Unable to load market data. Please check your internet connection or try again later."
        );

    }

    finally {

        refreshBtn.disabled = false;

    }

}



function renderCoins(coinList) {

    coinTableBody.innerHTML = "";

    if (coinList.length === 0) {

        loadingState.classList.add("hidden");

        errorState.classList.add("hidden");

        emptyState.classList.remove("hidden");

        return;

    }

    coinList.forEach((coin, index) => {

        const row = document.createElement("tr");
        row.dataset.coinId = coin.id;
        row.style.cursor = "pointer";

        
        const rankCell = document.createElement("td");

        rankCell.textContent = coin.market_cap_rank ?? index + 1;


       
        const assetCell = document.createElement("td");

        const assetContainer = document.createElement("div");

        assetContainer.style.display = "flex";

        assetContainer.style.alignItems = "center";

        assetContainer.style.gap = "10px";

        const coinImage = document.createElement("img");

        coinImage.src = coin.image;

        coinImage.alt = coin.name;

        coinImage.width = 30;

        coinImage.height = 30;

        coinImage.style.borderRadius = "50%";

        const coinInfo = document.createElement("div");

        const coinName = document.createElement("strong");

        coinName.textContent = coin.name;

        const coinSymbol = document.createElement("small");

        coinSymbol.textContent = coin.symbol.toUpperCase();

        coinSymbol.style.display = "block";

        coinSymbol.style.color = "#8992a3";

        coinInfo.append(coinName, coinSymbol);

        assetContainer.append(coinImage, coinInfo);

        assetCell.appendChild(assetContainer);


       
        const priceCell = document.createElement("td");

        priceCell.textContent = formatCurrency(
            coin.current_price
        );


        
        const changeCell = document.createElement("td");

        const change = coin.price_change_percentage_24h;

        changeCell.textContent =
            change === null || change === undefined
                ? "N/A"
                : `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`;

        changeCell.style.color =
            change === null || change === undefined
                ? "#8992a3"
                : change >= 0
                    ? "#19c784"
                    : "#f05b69";


        
        const marketCapCell = document.createElement("td");

        marketCapCell.textContent = formatCurrency(
            coin.market_cap
        );


       

const watchlistCell = document.createElement("td");

const starButton = document.createElement("button");

const saved = isCoinSaved(coin.id);

starButton.className = "watchlist-btn";

starButton.dataset.coinId = coin.id;

starButton.textContent = saved ? "★" : "☆";

starButton.style.background = "transparent";

starButton.style.border = "none";

starButton.style.color = saved ? "#f5c542" : "#8992a3";

starButton.style.fontSize = "22px";

starButton.style.cursor = "pointer";

starButton.title = saved ? "Remove from watchlist" : "Add to watchlist";

watchlistCell.appendChild(starButton);



       
        row.append(
            rankCell,
            assetCell,
            priceCell,
            changeCell,
            marketCapCell,
            watchlistCell
        );

        coinTableBody.appendChild(row);

    });

}




refreshBtn.addEventListener("click", () => {

    fetchCoins();

});




retryBtn.addEventListener("click", () => {

    fetchCoins();

});




function initializeApp() {

    console.log("Market Tracker Started!");
watchlistCount.textContent = watchlist.length;
    fetchCoins();

}



initializeApp();



function searchCoins() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    const sourceCoins = searchResults ?? coins;

    return sourceCoins.filter((coin) => {
        return (
            coin.name.toLowerCase().includes(searchTerm) ||
            coin.symbol.toLowerCase().includes(searchTerm)
        );
    });
}




function sortCoins(coinList) {

    const sortValue = sortSelect.value;

    const sortedCoins = [...coinList];

    switch (sortValue) {

        case "market_cap_desc":

            sortedCoins.sort((a, b) =>
                (b.market_cap ?? -Infinity) -
                (a.market_cap ?? -Infinity)
            );

            break;


        case "market_cap_asc":

            sortedCoins.sort((a, b) =>
                (a.market_cap ?? Infinity) -
                (b.market_cap ?? Infinity)
            );

            break;


        case "price_desc":

            sortedCoins.sort((a, b) =>
                (b.current_price ?? -Infinity) -
                (a.current_price ?? -Infinity)
            );

            break;


        case "price_asc":

            sortedCoins.sort((a, b) =>
                (a.current_price ?? Infinity) -
                (b.current_price ?? Infinity)
            );

            break;


        case "change_desc":

            sortedCoins.sort((a, b) =>
                (b.price_change_percentage_24h ?? -Infinity) -
                (a.price_change_percentage_24h ?? -Infinity)
            );

            break;


        case "change_asc":

            sortedCoins.sort((a, b) =>
                (a.price_change_percentage_24h ?? Infinity) -
                (b.price_change_percentage_24h ?? Infinity)
            );

            break;

    }

    return sortedCoins;

}





function updateCoinList() {

    let filteredCoins = searchCoins();

   
    if (isWatchlistView) {

        
        const allAvailableCoins = [...coins, ...extraCoins];

        if (searchInput.value.trim() === "") {
            filteredCoins = allAvailableCoins;
        }

        filteredCoins = filteredCoins.filter(coin =>
            watchlist.includes(coin.id)
        );

    }

    const sortedCoins = sortCoins(filteredCoins);

    renderCoins(sortedCoins);

}
async function fetchSearchResults(query) {
    showLoading();

    try {

        const searchResponse = await fetch(
            `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(query)}`
        );

        if (!searchResponse.ok) {
            throw new Error("Coin search failed");
        }

        const searchData = await searchResponse.json();

        const matchingCoins = searchData.coins.slice(0, 20);

        if (matchingCoins.length === 0) {
            searchResults = [];
            updateCoinList();
            return;
        }

    
        const coinIds = matchingCoins
            .map(coin => coin.id)
            .join(",");

        const marketResponse = await fetch(
            `https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&ids=${encodeURIComponent(coinIds)}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`
        );

        if (!marketResponse.ok) {
            throw new Error("Market data search failed");
        }

        searchResults = await marketResponse.json();

    
searchResults.forEach((searchedCoin) => {

    const alreadyExists = coins.some(
        coin => coin.id === searchedCoin.id
    );

    const alreadySaved = extraCoins.some(
        coin => coin.id === searchedCoin.id
    );

    if (!alreadyExists && !alreadySaved) {
        extraCoins.push(searchedCoin);
    }

});

        loadingState.classList.add("hidden");
        errorState.classList.add("hidden");
        emptyState.classList.add("hidden");

        updateCoinList();

    } catch (error) {
        console.error("Global search error:", error);

        showError(
            "Unable to search coins. Please try again later."
        );
    }
}


searchInput.addEventListener("input", () => {

    const query = searchInput.value.trim();

    clearTimeout(searchTimer);

    if (query === "") {
        searchResults = null;
        updateCoinList();
        return;
    }

    searchTimer = setTimeout(() => {
        fetchSearchResults(query);
    }, 500);

});


sortSelect.addEventListener("change", () => {

    updateCoinList();

});


function saveWatchlist() {

    localStorage.setItem(
        "cryptoWatchlist",
        JSON.stringify(watchlist)
    );

    watchlistCount.textContent = watchlist.length;

}



function isCoinSaved(coinId) {

    return watchlist.includes(coinId);

}



function toggleWatchlist(coinId) {

    if (isCoinSaved(coinId)) {

        watchlist = watchlist.filter(
            id => id !== coinId
        );

    } else {

        watchlist.push(coinId);

    }

    saveWatchlist();

    updateCoinList();

}




coinTableBody.addEventListener("click", (event) => {

    const starButton = event.target.closest(".watchlist-btn");

    if (!starButton) return;

    const coinId = starButton.dataset.coinId;

    toggleWatchlist(coinId);

});


function showWatchlist() {

    isWatchlistView = true;

    overviewBtn.classList.remove("active");

    watchlistBtn.classList.add("active");

    document.getElementById("listTitle").textContent =
        "My Watchlist";

    updateCoinList();

}


function showOverview() {

    isWatchlistView = false;

    watchlistBtn.classList.remove("active");

    overviewBtn.classList.add("active");

    document.getElementById("listTitle").textContent =
        "Top Cryptocurrencies";

    updateCoinList();

}



watchlistBtn.addEventListener("click", showWatchlist);

overviewBtn.addEventListener("click", showOverview);

function formatDetailCurrency(value) {
    if (value === null || value === undefined) return "N/A";

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(value);
}

function formatDetailNumber(value) {
    if (value === null || value === undefined) return "N/A";

    return new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 2
    }).format(value);
}
let chartRequestId = 0;
async function fetchChartData(days) {
    if (!currentCoinId) return;

    const requestId = ++chartRequestId;

    selectedChartDays = days;

    try {
        const response = await fetch(
            `https://api.coingecko.com/api/v3/coins/${currentCoinId}/market_chart?vs_currency=inr&days=${days}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch chart data");
        }
const data = await response.json();

if (requestId !== chartRequestId) return;

currentChartPrices = data.prices;
drawPriceChart(currentChartPrices);

} catch (error) {
    console.error("Chart data error:", error);
}
}
chartRangeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const days = Number(button.dataset.days);

        chartRangeButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        fetchChartData(days);
    });
});
function drawPriceChart(prices) {
    const canvas = priceChart;
    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = 250;
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    ctx.scale(pixelRatio, pixelRatio);
    ctx.clearRect(0, 0, width, height);

    if (!prices || prices.length < 2) return;

    const values = prices.map(item => item[1]);

const firstPrice = values[0];
const lastPrice = values[values.length - 1];

const percentageChange =
    ((lastPrice - firstPrice) / firstPrice) * 100;

startPrice.textContent = formatDetailCurrency(firstPrice);
currentPrice.textContent = formatDetailCurrency(lastPrice);

sevenDayChange.textContent =
    `${percentageChange >= 0 ? "+" : ""}${percentageChange.toFixed(2)}%`;
    const rangeLabels = {
    1: "24H Change",
    7: "7-Day Change",
    30: "30-Day Change",
    365: "1-Year Change"
};

chartChangeLabel.textContent =
    rangeLabels[selectedChartDays] || "Price Change";

sevenDayChange.classList.toggle("positive", percentageChange >= 0);
sevenDayChange.classList.toggle("negative", percentageChange < 0);

    const minPrice = Math.min(...values);
    const maxPrice = Math.max(...values);
    const range = maxPrice - minPrice || 1;

    const padding = 20;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    ctx.beginPath();

    values.forEach((price, index) => {
        const x = padding + (index / (values.length - 1)) * chartWidth;
        const y = padding + ((maxPrice - price) / range) * chartHeight;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.strokeStyle = values[values.length - 1] >= values[0]
        ? "#22c55e"
        : "#ef4444";

    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
}

async function openCoinDetails(coinId) {
    currentCoinId = coinId;
    coinModal.classList.remove("hidden");
    detailLoading.classList.remove("hidden");
    detailError.classList.add("hidden");
    coinDetailContent.classList.add("hidden");

    try {
        const response = await fetch(
            `https://api.coingecko.com/api/v3/coins/${coinId}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch coin details");
        }

        const data = await response.json();
        const market = data.market_data;

        document.getElementById("detailImage").src = data.image.large;
        document.getElementById("detailName").textContent = data.name;
        document.getElementById("detailSymbol").textContent =
            data.symbol.toUpperCase();

        document.getElementById("detailPrice").textContent =
            formatDetailCurrency(market.current_price.inr);

        const change = market.price_change_percentage_24h;
        const changeElement = document.getElementById("detailChange");

        changeElement.textContent =
            `${change >= 0 ? "+" : ""}${change?.toFixed(2) ?? "N/A"}% (24h)`;

        changeElement.style.color =
            change >= 0 ? "#16c784" : "#ea3943";

        const description = data.description.en
            ? data.description.en.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
            : "No description available.";

        document.getElementById("detailDescription").textContent =
            description || "No description available.";

        document.getElementById("detailMarketCap").textContent =
            formatDetailCurrency(market.market_cap.inr);

        document.getElementById("detailVolume").textContent =
            formatDetailCurrency(market.total_volume.inr);

        document.getElementById("detailHigh").textContent =
            formatDetailCurrency(market.high_24h.inr);

        document.getElementById("detailLow").textContent =
            formatDetailCurrency(market.low_24h.inr);

        document.getElementById("detailCirculating").textContent =
            formatDetailNumber(market.circulating_supply);

        document.getElementById("detailTotalSupply").textContent =
            formatDetailNumber(market.total_supply);

        detailLoading.classList.add("hidden");
        coinDetailContent.classList.remove("hidden");

selectedChartDays = 7;

chartRangeButtons.forEach((button) => {
    button.classList.toggle(
        "active",
        Number(button.dataset.days) === 7
    );
});

fetchChartData(7);


    } catch (error) {
        console.error("Coin detail error:", error);
        detailLoading.classList.add("hidden");
        detailError.classList.remove("hidden");
        detailError.textContent =
            "Could not load details. Please try again.";
    }
}

function closeCoinDetails() {
    coinModal.classList.add("hidden");
}

closeModal.addEventListener("click", closeCoinDetails);

coinModal.addEventListener("click", (event) => {
    if (event.target === coinModal) {
        closeCoinDetails();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeCoinDetails();
    }
});
coinTableBody.addEventListener("click", (event) => {
    if (event.target.closest(".watchlist-btn")) {
        return;
    }

    const row = event.target.closest("tr");

    if (!row || !row.dataset.coinId) return;

    openCoinDetails(row.dataset.coinId);
});

setInterval(() => {
    console.log("Auto refresh triggered!");
    fetchCoins();
}, 60000);