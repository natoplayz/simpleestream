/* =========================================================
   ESTREAM HOME
========================================================= */

const OMDB_API_KEY = "b3aa6957";
const TMDB_API_KEY = "355c7191de5cb3f569b2a6b34cc274bc";

const BASE_PATH = "/simpleestream/";


const TMDB_IMAGE = "https://image.tmdb.org/t/p/w780";
const TMDB_BACKDROP = "https://image.tmdb.org/t/p/original";

/* CHRISTMAS MOVIE WHITELIST */

const CHRISTMAS_MOVIES = [
    { title: "Home Alone", year: 1990 },
    { title: "Home Alone 2: Lost in New York", year: 1992 },
    { title: "Elf", year: 2003 },
    { title: "The Polar Express", year: 2004 },
    { title: "How the Grinch Stole Christmas", year: 2000 },
    { title: "The Grinch", year: 2018 },
    { title: "Klaus", year: 2019 },
    { title: "The Christmas Chronicles", year: 2018 },
    { title: "The Christmas Chronicles 2", year: 2020 },
    { title: "Arthur Christmas", year: 2011 },
    { title: "The Santa Clause", year: 1994 },
    { title: "The Santa Clause 2", year: 2002 },
    { title: "The Santa Clause 3: The Escape Clause", year: 2006 },
    { title: "National Lampoon's Christmas Vacation", year: 1989 },
    { title: "A Christmas Story", year: 1983 },
    { title: "Jingle All the Way", year: 1996 },
    { title: "The Muppet Christmas Carol", year: 1992 },
    { title: "Love Actually", year: 2003 },
    { title: "The Holiday", year: 2006 },
    { title: "It's a Wonderful Life", year: 1946 },
    { title: "Miracle on 34th Street", year: 1994 },
    { title: "Scrooged", year: 1988 },
    { title: "Christmas with the Kranks", year: 2004 },
    { title: "Four Christmases", year: 2008 },
    { title: "Last Christmas", year: 2019 },
    { title: "Spirited", year: 2022 },
    { title: "Jingle Jangle: A Christmas Journey", year: 2020 },
    { title: "The Nightmare Before Christmas", year: 1993 }
];


/* CHRISTMAS TV WHITELIST */

const CHRISTMAS_TV_SHOWS = [
    { title: "The Santa Clauses", year: 2022 },
    { title: "Dash & Lily", year: 2020 },
    { title: "Home for Christmas", year: 2019 },
    { title: "Merry Happy Whatever", year: 2019 },
    { title: "I Hate Christmas", year: 2022 },
    { title: "A Storm for Christmas", year: 2022 },
    { title: "Christmas Flow", year: 2021 },
    { title: "Over Christmas", year: 2020 },
    { title: "The Moodys", year: 2019 },
    { title: "A Moody Christmas", year: 2012 }
];


/* =========================================================
   DOM
========================================================= */

const searchToggle =
    document.getElementById("searchToggle");

const searchPanel =
    document.getElementById("searchPanel");

const searchInput =
    document.getElementById("searchInput");

const closeSearch =
    document.getElementById("closeSearch");

const suggestions =
    document.getElementById("suggestions");


const popularMovies =
    document.getElementById("popularMovies");

const christmasMovies =
    document.getElementById("christmasMovies");

const christmasTV =
    document.getElementById("christmasTV");

const trendingMovies =
    document.getElementById("trendingMovies");

const topRatedMovies =
    document.getElementById("topRatedMovies");

const recentMovies =
    document.getElementById("recentMovies");

const catalogRows =
    document.getElementById("catalogRows");


const hero =
    document.getElementById("hero");

const heroBackdrop =
    document.querySelector(".hero-backdrop");

const heroTitle =
    document.getElementById("heroTitle");

const heroDescription =
    document.getElementById("heroDescription");

const heroMeta =
    document.getElementById("heroMeta");

const heroWatch =
    document.getElementById("heroWatch");

const heroDetails =
    document.getElementById("heroDetails");

const heroDots =
    document.getElementById("heroDots");


const detailsModal =
    document.getElementById("detailsModal");

const modalBackdrop =
    document.getElementById("modalBackdrop");

const modalClose =
    document.getElementById("modalClose");

const modalImage =
    document.getElementById("modalImage");

const modalTitle =
    document.getElementById("modalTitle");

const modalDescription =
    document.getElementById("modalDescription");

const modalMeta =
    document.getElementById("modalMeta");

const modalWatch =
    document.getElementById("modalWatch");

const profileButton =
    document.getElementById("profileButton");

const myListPanel =
    document.getElementById("myListPanel");

const myListContainer =
    document.getElementById("myListContainer");

const closeMyList =
    document.getElementById("closeMyList");


let debounceTimer = null;

let heroItems = [];

let currentHeroIndex = 0;

let heroTimer = null;


/* =========================================================
   TMDB
========================================================= */

async function tmdbRequest(
    endpoint,
    params = {}
) {

    if (
        !TMDB_API_KEY ||
        TMDB_API_KEY === "YOUR_TMDB_API_KEY"
    ) {
        console.warn(
            "TMDB API key has not been configured."
        );

        return null;
    }


    const query =
        new URLSearchParams({
            api_key: TMDB_API_KEY,
            language: "en-US",
            ...params
        });


    const url =
        `https://api.themoviedb.org/3${endpoint}?${query.toString()}`;


    try {

        const response =
            await fetch(url);

        if (!response.ok) {
            throw new Error(
                `TMDB HTTP ${response.status}`
            );
        }

        return await response.json();

    } catch (error) {

        console.error(
            "TMDB request failed:",
            error
        );

        return null;
    }
}

/* =========================================================
   CURATED CHRISTMAS TITLE LOADER
========================================================= */

async function loadCuratedChristmasTitles(type, titles) {

    const results = new Array(titles.length);

    let nextIndex = 0;

    function normaliseTitle(title) {
        return String(title || "")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
    }

    async function worker() {

        while (true) {

            const index = nextIndex++;

            if (index >= titles.length) {
                return;
            }

            const entry = titles[index];

            const searchData = await tmdbRequest(
                `/search/${type}`,
                {
                    query: entry.title,
                    include_adult: false
                }
            );

            const expectedTitle =
                normaliseTitle(entry.title);

            const matchingTitle =
                (searchData?.results || []).find(item => {

                    const resultTitle =
                        type === "movie"
                            ? item.title
                            : item.name;

                    const releaseDate =
                        type === "movie"
                            ? item.release_date
                            : item.first_air_date;

                    return (
                        normaliseTitle(resultTitle) === expectedTitle &&
                        releaseDate?.startsWith(String(entry.year))
                    );
                });

            results[index] = matchingTitle || null;
        }
    }

    // Limit simultaneous requests to avoid flooding TMDB.
    const workerCount = Math.min(3, titles.length);

    await Promise.all(
        Array.from(
            { length: workerCount },
            () => worker()
        )
    );

    return results.filter(
        item => item && item.poster_path
    );
}

/* =========================================================
   HOME DATA
========================================================= */

async function loadHome() {

    if (
        !TMDB_API_KEY ||
        TMDB_API_KEY === "YOUR_TMDB_API_KEY"
    ) {

        showTMDBSetupMessage();

        return;
    }


    const today =
        new Date()
            .toISOString()
            .slice(0, 10);


    const recentDate =
        new Date();

    recentDate.setDate(
        recentDate.getDate() - 120
    );


    const recentStart =
        recentDate
            .toISOString()
            .slice(0, 10);


    const currentYear =
        new Date().getFullYear();
   const currentDate = new Date();

const christmasSeason =
    currentDate.getMonth() === 10 ||
    currentDate.getMonth() === 11 ||
    (
        currentDate.getMonth() === 0 &&
        currentDate.getDate() <= 7
    );

const christmasMoviesSection =
    christmasMovies?.closest(".content-section");

const christmasTVSection =
    christmasTV?.closest(".content-section");

// Hide both sections until their data has loaded.
if (christmasMoviesSection) {
    christmasMoviesSection.style.display = "none";
}

if (christmasTVSection) {
    christmasTVSection.style.display = "none";
}


    const [
        popular,
        trending,
        topRated,
        recent,

        trendingMoviesData,
        trendingTVData,

        popularMoviesData,
        popularTVData,

        newMoviesData,
        newTVData,

        movies2026Data,
        tv2026Data,

        actionData,
        comedyData,

        australiaData,

        topRatedTVData

    ] = await Promise.all([

        /* EXISTING ROWS */

        tmdbRequest(
            "/trending/all/week"
        ),

        tmdbRequest(
            "/trending/all/day"
        ),

        tmdbRequest(
            "/movie/top_rated"
        ),

        tmdbRequest(
            "/movie/now_playing"
        ),


        /* TRENDING MOVIES */

        tmdbRequest(
            "/trending/movie/week"
        ),


        /* TRENDING TV */

        tmdbRequest(
            "/trending/tv/week"
        ),


        /* POPULAR MOVIES */

        tmdbRequest(
            "/movie/popular"
        ),


        /* POPULAR TV */

        tmdbRequest(
            "/tv/popular"
        ),


        /* NEW MOVIES */

        tmdbRequest(
            "/discover/movie",
            {
                "primary_release_date.gte":
                    recentStart,

                "primary_release_date.lte":
                    today,

                sort_by:
                    "primary_release_date.desc",

                region:
                    "AU"
            }
        ),


        /* NEW TV */

        tmdbRequest(
            "/discover/tv",
            {
                "first_air_date.gte":
                    recentStart,

                "first_air_date.lte":
                    today,

                sort_by:
                    "first_air_date.desc"
            }
        ),


        /* 2026 MOVIES */

        tmdbRequest(
            "/discover/movie",
            {
                primary_release_year:
                    currentYear,

                sort_by:
                    "popularity.desc"
            }
        ),


        /* 2026 TV */

        tmdbRequest(
            "/discover/tv",
            {
                first_air_date_year:
                    currentYear,

                sort_by:
                    "popularity.desc"
            }
        ),


        /* ACTION */

        tmdbRequest(
            "/discover/movie",
            {
                with_genres:
                    "28",

                sort_by:
                    "popularity.desc"
            }
        ),


        /* COMEDY */

        tmdbRequest(
            "/discover/movie",
            {
                with_genres:
                    "35",

                sort_by:
                    "popularity.desc"
            }
        ),


        /* AUSTRALIA */

        tmdbRequest(
            "/discover/movie",
            {
                "primary_release_date.gte":
                    recentStart,

                "primary_release_date.lte":
                    today,

                region:
                    "AU",

                sort_by:
                    "popularity.desc"
            }
        ),


        /* TOP RATED TV */

        tmdbRequest(
            "/tv/top_rated"
        )

    ]);


    /* EXISTING HOME ROWS */

    renderMovieRow(
        popularMovies,
        popular?.results || []
    );


    renderMovieRow(
        trendingMovies,
        trending?.results || []
    );


    renderMovieRow(
        topRatedMovies,
        topRated?.results || []
    );


    renderMovieRow(
        recentMovies,
        recent?.results || []
    );

   /* CHRISTMAS CATALOGUE */

if (
    christmasSeason &&
    christmasMovies &&
    christmasTV
) {

    Promise.all([

        loadCuratedChristmasTitles(
            "movie",
            CHRISTMAS_MOVIES
        ),

        loadCuratedChristmasTitles(
            "tv",
            CHRISTMAS_TV_SHOWS
        )

    ]).then(([movieResults, tvResults]) => {

        renderMovieRow(
            christmasMovies,
            movieResults
        );

        renderMovieRow(
            christmasTV,
            tvResults
        );

        if (
            christmasMoviesSection &&
            movieResults.length
        ) {
            christmasMoviesSection.style.display = "";
        }

        if (
            christmasTVSection &&
            tvResults.length
        ) {
            christmasTVSection.style.display = "";
        }

    }).catch(error => {

        console.error(
            "Christmas catalogue failed:",
            error
        );

    });
}

    /* HERO */

    heroItems =
        (popular?.results || [])
            .filter(item =>
                (
                    item.media_type === "movie" ||
                    item.media_type === "tv"
                ) &&
                item.backdrop_path
            )
            .slice(0, 5);


    setupHero();


    /* NEW CATALOGUE */

    renderCatalogRows([

        {
            title: "Trending Movies",
            subtitle: "What's getting the most attention right now",
            items:
                trendingMoviesData?.results || []
        },

        {
            title: "Trending TV Shows",
            subtitle: "Shows everyone is talking about",
            items:
                trendingTVData?.results || []
        },

        {
            title: "Popular Movies",
            subtitle: "The most popular movies on TMDB",
            items:
                popularMoviesData?.results || []
        },

        {
            title: "Popular TV Shows",
            subtitle: "Popular series worth checking out",
            items:
                popularTVData?.results || []
        },

        {
            title: "New Movie Releases",
            subtitle: "Recently released movies",
            items:
                newMoviesData?.results || []
        },

        {
            title: "New TV Shows",
            subtitle: "Recently released series",
            items:
                newTVData?.results || []
        },

        {
            title: `${currentYear} Movies`,
            subtitle: `Movies released in ${currentYear}`,
            items:
                movies2026Data?.results || []
        },

        {
            title: `${currentYear} TV Shows`,
            subtitle: `TV shows released in ${currentYear}`,
            items:
                tv2026Data?.results || []
        },

        {
            title: "Action Movies",
            subtitle: "Explosions, fights and big adventures",
            items:
                actionData?.results || []
        },

        {
            title: "Comedy Movies",
            subtitle: "Something a bit more fun",
            items:
                comedyData?.results || []
        },

        {
            title: "Popular New Releases in Australia",
            subtitle: "Recent movies with Australian releases",
            items:
                australiaData?.results || []
        },

        {
            title: "Top Rated TV Shows",
            subtitle: "Highly rated series",
            items:
                topRatedTVData?.results || []
        }

    ]);
}

/* =========================================================
   CARD RENDERING
========================================================= */

function renderMovieRow(
    container,
    items
) {

    container.innerHTML = "";


    items
        .filter(item => item.poster_path)
        .forEach((item, index) => {

            const card =
                createMovieCard(
                    item,
                    index
                );

            container.appendChild(card);

        });
}

function renderCatalogRows(rows) {

    if (!catalogRows) {
        return;
    }


    catalogRows.innerHTML = "";


    rows.forEach(
        (row, rowIndex) => {

            if (
                !row.items ||
                !row.items.length
            ) {
                return;
            }


            const section =
                document.createElement("section");

            section.className =
                "content-section catalog-section";


            const rowID =
                `catalog-row-${rowIndex}`;


            section.innerHTML = `

                <div class="section-heading">

                    <div>

                        <h2>
                            ${escapeHTML(row.title)}
                        </h2>

                        <p>
                            ${escapeHTML(row.subtitle)}
                        </p>

                    </div>

                    <div class="section-arrows">

                        <button
                            class="carousel-arrow catalog-arrow"
                            data-direction="-1"
                            aria-label="Scroll left"
                        >
                            ‹
                        </button>

                        <button
                            class="carousel-arrow catalog-arrow"
                            data-direction="1"
                            aria-label="Scroll right"
                        >
                            ›
                        </button>

                    </div>

                </div>


                <div
                    class="movie-row"
                    id="${rowID}"
                ></div>

            `;


            catalogRows.appendChild(
                section
            );


            const movieRow =
                section.querySelector(
                    `#${rowID}`
                );


            renderMovieRow(
                movieRow,
                row.items
            );


            section
                .querySelectorAll(
                    ".catalog-arrow"
                )
                .forEach(
                    button => {

                        button.addEventListener(
                            "click",
                            () => {

                                const direction =
                                    Number(
                                        button.dataset.direction
                                    );


                                movieRow.scrollBy({

                                    left:
                                        direction * 700,

                                    behavior:
                                        "smooth"

                                });

                            }
                        );

                    }
                );

        }
    );
}


function createMovieCard(
    item,
    index = 0
) {

    const card =
        document.createElement("article");

    card.className = "movie-card";


    const title =
        item.title ||
        item.name ||
        "Unknown";


    const year =
        (
            item.release_date ||
            item.first_air_date ||
            ""
        ).substring(0, 4);


    const type =
        item.media_type ||
        (
            item.first_air_date
                ? "tv"
                : "movie"
        );


    const poster =
        item.poster_path
            ? TMDB_IMAGE + item.poster_path
            : "";


    card.innerHTML = `

        <div class="movie-poster">

            <img
                src="${poster}"
                alt="${escapeHTML(title)}"
                loading="lazy"
            >

            <div class="movie-overlay">

                <div class="play-circle">
                    ▶
                </div>

            </div>

            ${
                index < 10
                    ? `<div class="card-number">${index + 1}</div>`
                    : ""
            }

        </div>

        <div class="movie-info">

            <div class="movie-title">
                ${escapeHTML(title)}
            </div>

            <div class="movie-meta">

                <span>${year || "—"}</span>

                <span>
                    ${
                        type === "tv"
                            ? "TV"
                            : "Movie"
                    }
                </span>

            </div>

        </div>

    `;


    card.addEventListener(
        "click",
        () => openTMDBItem(item)
    );


    return card;
}


/* =========================================================
   TMDB → IMDb → PLAYER
========================================================= */

async function openTMDBItem(item) {

    const type =
        item.media_type ||
        (
            item.first_air_date
                ? "tv"
                : "movie"
        );


    const endpoint =
        type === "tv"
            ? `/tv/${item.id}/external_ids`
            : `/movie/${item.id}/external_ids`;


    const external =
        await tmdbRequest(endpoint);


    if (
        !external ||
        !external.imdb_id
    ) {

        alert(
            "This title does not currently have an IMDb ID."
        );

        return;
    }


    openPlayer(
        item,
        external.imdb_id,
        type
    );
}


function openPlayer(
    item,
    imdbID,
    type
) {

    const title =
        item.title ||
        item.name ||
        "watch";


    const slug =
        slugify(title);


    const params =
        new URLSearchParams({

            imdb: imdbID,

            type: type

        });


    window.location.href =
    `${BASE_PATH}player/${slug}?${params.toString()}`;
}


/* =========================================================
   HERO
========================================================= */

function setupHero() {

    if (!heroItems.length) {
        return;
    }


    heroDots.innerHTML = "";


    heroItems.forEach(
        (_, index) => {

            const dot =
                document.createElement("div");

            dot.className =
                "hero-dot";


            if (index === 0) {
                dot.classList.add("active");
            }


            heroDots.appendChild(dot);

        }
    );


    showHero(0);


    clearInterval(heroTimer);


    heroTimer =
        setInterval(
            () => {

                currentHeroIndex =
                    (
                        currentHeroIndex + 1
                    ) %
                    heroItems.length;


                showHero(
                    currentHeroIndex
                );

            },
            9000
        );
}


function showHero(index) {

    const item =
        heroItems[index];


    if (!item) {
        return;
    }


    const title =
        item.title ||
        item.name ||
        "Unknown";


    const year =
        (
            item.release_date ||
            item.first_air_date ||
            ""
        ).substring(0, 4);


    heroBackdrop.style.backgroundImage =
        `url("${TMDB_BACKDROP}${item.backdrop_path}")`;


    heroTitle.textContent =
        title;


    heroDescription.textContent =
        item.overview ||
        "Discover this title on eStream.";


    heroMeta.innerHTML = `

        <span class="rating">
            ★ ${item.vote_average
                ? item.vote_average.toFixed(1)
                : "N/A"}
        </span>

        <span>
            ${year || "—"}
        </span>

        <span>
            ${
                item.media_type === "tv"
                    ? "TV"
                    : "Movie"
            }
        </span>

    `;


    heroWatch.onclick =
        () => openTMDBItem(item);


    heroDetails.onclick =
        () => showDetails(item);


    [...heroDots.children]
        .forEach(
            (dot, dotIndex) => {

                dot.classList.toggle(
                    "active",
                    dotIndex === index
                );

            }
        );
}


/* =========================================================
   DETAILS MODAL
========================================================= */

async function showDetails(item) {

    modalTitle.textContent =
        item.title ||
        item.name ||
        "Unknown";


    modalDescription.textContent =
        item.overview ||
        "No description available.";


    modalImage.style.backgroundImage =
        item.poster_path
            ? `url("${TMDB_BACKDROP}${item.backdrop_path || item.poster_path}")`
            : "none";


    const year =
        (
            item.release_date ||
            item.first_air_date ||
            ""
        ).substring(0, 4);


    modalMeta.innerHTML = `

        <span class="rating">
            ★ ${
                item.vote_average
                    ? item.vote_average.toFixed(1)
                    : "N/A"
            }
        </span>

        <span>${year}</span>

        <span>
            ${
                item.media_type === "tv"
                    ? "TV"
                    : "Movie"
            }
        </span>

    `;


    modalWatch.onclick =
        () => openTMDBItem(item);


    detailsModal.classList.add(
        "open"
    );


    document.body.style.overflow =
        "hidden";
}


function closeDetails() {

    detailsModal.classList.remove(
        "open"
    );


    document.body.style.overflow =
        "";
}


modalClose.addEventListener(
    "click",
    closeDetails
);


modalBackdrop.addEventListener(
    "click",
    closeDetails
);


/* =========================================================
   SEARCH
========================================================= */

searchToggle.addEventListener(
    "click",
    openSearch
);


closeSearch.addEventListener(
    "click",
    closeSearchPanel
);


function openSearch() {

    searchPanel.classList.add(
        "open"
    );

    // Allow TV remote to focus search controls only while search is open
    searchInput.setAttribute("tabindex", "0");
    closeSearch.setAttribute("tabindex", "0");

    setTimeout(
        () => searchInput.focus(),
        100
    );
}

function closeSearchPanel() {

    searchPanel.classList.remove(
        "open"
    );

    // Remove hidden search controls from TV navigation
    searchInput.setAttribute("tabindex", "-1");
    closeSearch.setAttribute("tabindex", "-1");

    // Put focus back onto the actual search icon
    searchToggle.focus();
}


document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape"
        ) {

            if (
                myListPanel.classList.contains(
                    "open"
                )
            ) {

                closeMyListPanel();

                return;
            }


            if (
                detailsModal.classList.contains(
                    "open"
                )
            ) {

                closeDetails();

                return;
            }


            if (
                searchPanel.classList.contains(
                    "open"
                )
            ) {

                closeSearchPanel();

            }

        }

    }
);


searchInput.addEventListener(
    "input",
    () => {

        const query =
            searchInput.value.trim();


        clearTimeout(
            debounceTimer
        );


        if (!query) {

            suggestions.innerHTML =
                "";

            return;
        }


        debounceTimer =
            setTimeout(
                () =>
                    fetchSuggestions(query),
                300
            );

    }
);


/* =========================================================
   OMDB SEARCH
========================================================= */

async function fetchSuggestions(
    query
) {

    try {

        const response =
            await fetch(
                `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query)}`
            );


        const data =
            await response.json();


        suggestions.innerHTML =
            "";


        if (
            data.Response === "False" ||
            !data.Search
        ) {

            suggestions.innerHTML = `
                <div style="
                    padding:20px;
                    color:#777;
                ">
                    No results found.
                </div>
            `;

            return;
        }


        data.Search
            .slice(0, 8)
            .forEach(
                item => {

                    const result =
                        document.createElement(
                            "div"
                        );


                    result.className =
                        "search-result";


                    const poster =
                        item.Poster !== "N/A"
                            ? item.Poster
                            : "";


                    result.innerHTML = `

                        ${
                            poster
                                ? `
                                    <img
                                        src="${poster}"
                                        alt=""
                                    >
                                `
                                : `
                                    <div style="
                                        width:48px;
                                        height:68px;
                                        background:#222;
                                        border-radius:4px;
                                    "></div>
                                `
                        }

                        <div>

                            <div class="search-result-title">
                                ${escapeHTML(item.Title)}
                            </div>

                            <div class="search-result-meta">
                                ${item.Year}
                                ·
                                ${item.Type === "series"
                                    ? "TV"
                                    : "Movie"}
                            </div>

                        </div>

                    `;


                    result.addEventListener(
                        "click",
                        () =>
                            selectSearchResult(
                                item
                            )
                    );


                    suggestions.appendChild(
                        result
                    );

                }
            );

    } catch (error) {

        console.error(
            "Search failed:",
            error
        );

    }
}


async function selectSearchResult(
    item
) {

    suggestions.innerHTML =
        "";


    searchInput.value =
        `${item.Title} (${item.Year})`;


    /*
        We already have the IMDb ID
        directly from OMDb.
    */

    const type =
        item.Type === "series"
            ? "series"
            : "movie";


    const slug =
        slugify(item.Title);


    const params =
        new URLSearchParams({

            imdb: item.imdbID,

            type: type

        });


    window.location.href =
        `${BASE_PATH}player/${slug}?${params.toString()}`;
}


/* =========================================================
   MY LIST
========================================================= */

function getFavorites() {

    try {

        return JSON.parse(
            localStorage.getItem(
                "simpleestream:favorites"
            )
        ) || [];

    } catch (error) {

        console.error(
            "Could not load favourites:",
            error
        );

        return [];
    }
}


function openMyList() {

    renderMyList();

    myListPanel.style.display =
        "block";

    myListPanel.classList.add(
        "open"
    );

    document.body.style.overflow =
        "hidden";

    window.scrollTo(
        0,
        0
    );

    const firstFocusable =
        myListPanel.querySelector(
            ".movie-card, button"
        );

    if (firstFocusable) {

        setTimeout(
            () => firstFocusable.focus(),
            150
        );
    }
}


function closeMyListPanel() {

    myListPanel.classList.remove(
        "open"
    );

    myListPanel.style.display =
        "none";

    document.body.style.overflow =
        "";

    profileButton.focus();
}


function renderMyList() {

    const favorites =
        getFavorites();


    myListContainer.innerHTML =
        "";


    if (!favorites.length) {

        myListContainer.innerHTML = `

            <div class="my-list-empty">

                <h3>Your list is empty</h3>

                <p>
                    Add movies and TV shows
                    from their player page.
                </p>

            </div>

        `;

        return;
    }


    favorites.forEach(
        item => {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "movie-card";


            card.setAttribute(
                "tabindex",
                "0"
            );


            const poster =
                item.poster &&
                item.poster !== "N/A"
                    ? item.poster
                    : "";


            card.innerHTML = `

                <div class="movie-poster">

                    ${
                        poster
                            ? `
                                <img
                                    src="${poster}"
                                    alt="${escapeHTML(item.title)}"
                                    loading="lazy"
                                >
                            `
                            : `
                                <div class="my-list-no-poster">
                                    No Poster
                                </div>
                            `
                    }

                    <div class="movie-overlay">

                        <div class="play-circle">
                            ▶
                        </div>

                    </div>

                </div>


                <div class="movie-info">

                    <div class="movie-title">
                        ${escapeHTML(item.title)}
                    </div>

                    <div class="movie-meta">

                        <span>
                            ${escapeHTML(item.year || "—")}
                        </span>

                        <span>
                            ${
                                item.type === "series"
                                    ? "TV"
                                    : "Movie"
                            }
                        </span>

                    </div>

                </div>

            `;


            function openFavorite() {

                const slug =
                    slugify(
                        item.title
                    );


                const params =
                    new URLSearchParams({

                        imdb:
                            item.imdb,

                        type:
                            item.type

                    });


                window.location.href =
                    `${BASE_PATH}player/${slug}?${params.toString()}`;
            }


            card.addEventListener(
                "click",
                openFavorite
            );


            card.addEventListener(
                "keydown",
                event => {

                    if (
                        event.key === "Enter" ||
                        event.key === " "
                    ) {

                        event.preventDefault();

                        openFavorite();
                    }

                }
            );


            myListContainer.appendChild(
                card
            );

        }
    );
}


profileButton.addEventListener(
    "click",
    openMyList
);


closeMyList.addEventListener(
    "click",
    closeMyListPanel
);

/* =========================================================
   CAROUSEL BUTTONS
========================================================= */

document
    .querySelectorAll(".carousel-arrow")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const direction =
                    Number(
                        button.dataset.direction
                    );


                const row =
                    popularMovies;


                row.scrollBy({

                    left:
                        direction *
                        700,

                    behavior:
                        "smooth"

                });

            }
        );

    });


/* =========================================================
   HELPERS
========================================================= */

function slugify(text) {

    return String(text)

        .toLowerCase()

        .trim()

        .replace(
            /[^a-z0-9]+/g,
            "-"
        )

        .replace(
            /^-+|-+$/g,
            ""
        );

}


function escapeHTML(text) {

    return String(text)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   START
========================================================= */

loadHome();

const pageParams =
    new URLSearchParams(
        window.location.search
    );

if (
    pageParams.get("mylist") === "1"
) {

    setTimeout(
        () => {
            openMyList();
        },
        300
    );
}
