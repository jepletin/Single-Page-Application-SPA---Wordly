const form = document.querySelector("#search-form");
const input = document.querySelector("#word-input");
const word = document.querySelector("#word");
const phonetic = document.querySelector("#phonetic");
const partOfSpeech = document.querySelector("#part-of-speech");
const definition = document.querySelector("#definition");
const example = document.querySelector("#example");
const synonyms = document.querySelector("#synonyms");
const source = document.querySelector("#source");
const playButton = document.querySelector("#play-audio");

const audio = new Audio();
let audioURL = "";

form.addEventListener("submit", searchWord);

playButton.addEventListener("click", () => {
    if (!audioURL) return;

    audio.src = audioURL;
    audio.play();
});

function searchWord(e) {
    e.preventDefault();

    const search = input.value.trim();

    if (!search) {
        displayError("Please enter a word.");
        return;
    }

    fetchWord(search);
}

async function fetchWord(search) {
    try {
        const response = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${search}`
        );

        if (!response.ok) {
            throw new Error("Word not found.");
        }

        const data = await response.json();

        console.log(data); 

        displayWord(data[0]);

    } catch (error) {
        displayError(error.message);
    }
}

function displayWord(data) {

    word.textContent = data.word;

    phonetic.textContent =
        data.phonetic || "No pronunciation available.";

    partOfSpeech.textContent =
        data.meanings[0].partOfSpeech;

    definition.textContent =
        data.meanings[0].definitions[0].definition;

    example.textContent =
        data.meanings[0].definitions[0].example ||
        "No example available.";
let synList = [];

// Go through each meaning
data.meanings.forEach(function (meaning) {

    // If this meaning has synonyms, add them to the array
    if (meaning.synonyms) {
        for (let i = 0; i < meaning.synonyms.length; i++) {
            synList.push(meaning.synonyms[i]);
        }
    }

    // Go through each definition
    meaning.definitions.forEach(function (def) {

        // If this definition has synonyms, add them too
        if (def.synonyms) {
            for (let i = 0; i < def.synonyms.length; i++) {
                synList.push(def.synonyms[i]);
            }
        }

    });

});
//now once we have seen the meaning and definition we display the synonyms
if (synList.length > 0) {
    synonyms.textContent = synList.join(", ");
} else {
    synonyms.textContent = "No synonyms available.";
}
    source.textContent = "Dictionary Source";
    source.href = data.sourceUrls[0];
    const audioEntry = data.phonetics.find(
        phonetic => phonetic.audio
    );

    if (audioEntry) {
        audioURL = audioEntry.audio;
        playButton.style.display = "inline-block";
    } else {
        audioURL = "";
        playButton.style.display = "none";
    }
}

function displayError(message) {

    word.textContent = "";
    phonetic.textContent = "";
    partOfSpeech.textContent = "";
    definition.textContent = message;
    example.textContent = "";
    synonyms.textContent = "";
    source.textContent = "";
    source.removeAttribute("href");

    audioURL = "";
    playButton.style.display = "none";
}