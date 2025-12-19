const state = {
    money: 50,
    hunger: 10,
    suspicion: 0,
    inventory: ["Stale Bread", "Baker's Apron"],
    day: 1,
    history: [] // Track choices for endings
};

const dom = {
    date: document.getElementById('date-display'),
    smell: document.getElementById('smell-text'),
    sound: document.getElementById('sound-text'),
    story: document.getElementById('story-text'),
    choices: document.getElementById('choices'),
    money: document.getElementById('money-stat'),
    hungerBar: document.getElementById('hunger-bar'),
    suspicionBar: document.getElementById('suspicion-bar'),
    inventory: document.getElementById('inventory-list'),
    container: document.getElementById('game-container')
};

// --- Game Content Data ---
const scenarios = {
    start: {
        text: "September 29, 1793. The **Law of General Maximum** has passed. The Convention demands you sell bread at a fixed price, but the flour costs you more than that. You stand in your bakery. The shelves are empty. A line of angry Sans-Culottes is forming outside.",
        smell: "Yeasty dough mixed with the sharp tang of unwashed bodies.",
        sound: "Muffled angry murmurs from the street.",
        choices: [
            {
                text: "Open the doors and sell your last batch at the maximum price (Loss of 10 Livres).",
                next: "market_search",
                effect: (s) => { s.money -= 10; s.suspicion -= 5; s.hunger += 5; s.day += 1; }
            },
            {
                text: "Hide the good bread. Sell 'sawdust mix' to the mob.",
                next: "sold_sawdust",
                effect: (s) => { s.money += 20; s.suspicion += 15; s.day += 1; }
            },
            {
                text: "Claim you have no flour and close up shop.",
                next: "closed_shop",
                effect: (s) => { s.suspicion += 25; s.inventory.push("Hidden Bread"); s.day += 1; }
            }
        ]
    },
    sold_sawdust: {
        text: "You sell the gritty loaves. They grumble but buy them. You made a profit, but eyes linger on you with distrust. 'This tastes of wood,' someone spits. You survive, but at what cost to your reputation?",
        smell: "Dust and anxiety.",
        sound: "The crunch of bad bread.",
        choices: [
            {
                text: "Go to the market.",
                next: "market_search"
            }
        ]
    },
    closed_shop: {
        text: "You bar the door. 'Hoarder!' they scream. Stones hit your shutters. You sit in the dark with your secret stash of bread, eating alone while the city starves.",
        smell: "Stale air and fear.",
        sound: "Thuds against wood. Screams of 'Traitor!'",
        choices: [
            {
                text: "Wait for the mob to disperse.",
                next: "market_search",
                effect: (s) => { s.hunger -= 10; }
            }
        ]
    },
    market_search: {
        text: "It is time to resupply. The official market is empty. A shady miller approaches you in an alley. 'I have good white flour,' he whispers, 'but not for paper assignats. Gold or favors only.'",
        smell: "Rotting vegetables and wet stone.",
        sound: "Whispers in the alleyway.",
        choices: [
            {
                text: "Buy the black market flour (Cost: 30 Livres).",
                next: "civil_certificate",
                effect: (s) => {
                    if (s.money >= 30) { s.money -= 30; s.inventory.push("White Flour"); }
                    else { s.suspicion += 10; return; } // Handled by logic check ideally, but simplified here
                }
            },
            {
                text: "Threaten to report him to the Section.",
                next: "miller_denounced",
                effect: (s) => { s.suspicion -= 10; s.money += 10; } // Reward for patriotism
            },
            {
                text: "Walk away and scramble for scraps.",
                next: "civil_certificate",
                effect: (s) => { s.hunger += 10; s.inventory.push("Bad Flour"); }
            }
        ]
    },
    miller_denounced: {
        text: "You shout 'Profiteer!' The patrol nearby hears you. They drag the miller away. He screams curses at you. You are given a small reward for your 'vigilance', but you have no flour.",
        smell: "Ozone and sweat.",
        sound: "The miller's screaming fading away.",
        choices: [{ text: "Move on.", next: "civil_certificate" }]
    },
    civil_certificate: {
        text: "October 5, 1793. You need to renew your **Certificate of Civism** to keep your bakery license. The official at the Section look bored. 'Citizen,' he asks, 'What is the Third Estate?'",
        smell: "Old ink and bureaucratic dust.",
        sound: "The scratching of a quill pen.",
        choices: [
            {
                text: "'Everything.' (The correct revolutionary answer)",
                next: "neighbor_dilemma",
                effect: (s) => { s.suspicion -= 10; s.inventory.push("Civism Card"); }
            },
            {
                text: "'Nothing.'",
                next: "bad_answer_1",
                effect: (s) => { s.suspicion += 20; }
            },
            {
                text: "'It is the King's subjects.'",
                next: "bad_answer_2",
                effect: (s) => { s.suspicion += 50; }
            }
        ]
    },
    bad_answer_1: {
        text: "The official frowns. 'Your ignorance smells of aristocracy, Citizen. Watch yourself.' He stamps your paper reluctantly.",
        smell: "Cold sweat.",
        sound: "A heavy sigh.",
        choices: [{ text: "Leave quickly.", next: "neighbor_dilemma" }]
    },
    bad_answer_2: {
        text: "The room goes silent. 'The King is dead,' the official says icyly. 'And you may join him soon.' You are refused the certificate.",
        smell: "The sharp tang of danger.",
        sound: "Silence.",
        choices: [{ text: "Run.", next: "neighbor_dilemma", effect: (s) => { s.suspicion += 20; } }]
    },
    neighbor_dilemma: {
        text: "October 10, 1793. Your neighbor, Madame Defarge (no relation), knocks on your door late at night. She is a known royalist sympathizer. 'Hide me,' she begs. 'They are coming.'",
        smell: "Rain and lavender perfume.",
        sound: "Desperate knocking.",
        choices: [
            {
                text: "Hide her in the flour sacks. (Moral choice, high risk)",
                next: "hidden_neighbor",
                effect: (s) => { s.suspicion += 40; s.inventory.push("Golden Locket"); }
            },
            {
                text: "Denounce her to the patrol immediately.",
                next: "denounced_neighbor",
                effect: (s) => { s.suspicion -= 20; s.money += 20; }
            },
            {
                text: "Slam the door in her face.",
                next: "ignored_neighbor",
                effect: (s) => { s.hunger += 5; } // Guilt?
            }
        ]
    },
    hidden_neighbor: {
        text: "She trembles in your cellar. The patrol bangs on your door, searches the front room, and leaves. She gives you a locket in thanks before slipping away into the night.",
        smell: "Damp earth.",
        sound: "Boots overhead.",
        choices: [{ text: "Breathe.", next: "execution_day" }]
    },
    denounced_neighbor: {
        text: "They drag her away. She doesn't scream, just looks at you. You are hailed as a hero of the section.",
        smell: "",
        sound: "Cheers from the patrol.",
        choices: [{ text: "Count your blood money.", next: "execution_day" }]
    },
    ignored_neighbor: {
        text: "You hear her capture on the street moments later. You did nothing. You are safe, but your soul feels heavy.",
        smell: "",
        sound: "A short, sharp cry.",
        choices: [{ text: "Sleep.", next: "execution_day" }]
    },
    execution_day: {
        text: "October 16, 1793. **Marie Antoinette** is to be executed. The whole city is gathering at the Place de la Révolution. You are in the crowd. As the tumbril passes, the crowd roars 'Death to the Austrian!'",
        smell: "Blood, sweat, and wine.",
        sound: "A deafening roar of hate.",
        choices: [
            {
                text: "Cheer loudly with them. 'Vive la République!'",
                next: "bread_riot",
                effect: (s) => { s.suspicion -= 10; s.hunger += 5; }
            },
            {
                text: "Stay silent and look down.",
                next: "silent_protest",
                effect: (s) => { s.suspicion += 15; }
            },
            {
                text: "Throw a stone at her.",
                next: "bread_riot",
                effect: (s) => { s.suspicion -= 20; }
            }
        ]
    },
    silent_protest: {
        text: "A man next to you shoves you. 'Why do you not cheer, Citizen? Do you love the Capet whore?' You mumble an excuse about a sore throat.",
        smell: "Alcohol breath.",
        sound: "Suspicious grunting.",
        choices: [{ text: "Slip away.", next: "bread_riot" }]
    },
    bread_riot: {
        text: "November 1793. Winter is coming. There is no bread. A riot starts at your bakery. Women are breaking the windows. They don't want money, they want food.",
        smell: "Shattered glass and cold wind.",
        sound: "Glass breaking. Screams.",
        choices: [
            {
                text: "Give them everything you have.",
                next: "levee_en_masse",
                effect: (s) => { s.money = 0; s.inventory = []; s.suspicion -= 10; }
            },
            {
                text: "Call the National Guard.",
                next: "called_guard",
                effect: (s) => { s.suspicion += 30; s.money -= 10; } // Bribe
            },
            {
                text: "Fight them off with a rolling pin.",
                next: "fought_back",
                effect: (s) => { s.hunger += 20; s.suspicion += 10; } // Injured
            }
        ]
    },
    called_guard: {
        text: "The Guard disperses the women with bayonets. It is brutal. The street is quiet, but the neighbors glare at you.",
        smell: "Metallic blood.",
        sound: "Whimpering.",
        choices: [{ text: "Bar the windows.", next: "levee_en_masse" }]
    },
    fought_back: {
        text: "You are bruised and battered, but your shop is yours. You have defended your property, a very bourgeois concept.",
        smell: "Bruised flesh.",
        sound: "Heavy breathing.",
        choices: [{ text: "Tend to your wounds.", next: "levee_en_masse" }]
    },
    levee_en_masse: {
        text: "February 1794. The **Levée en masse** (mass conscription) is in full effect. France is at war with all of Europe. Recruiters enter your shop.",
        smell: "Gunpowder and pipe tobacco.",
        sound: "Drums.",
        choices: [
            {
                text: "Show them your baking license. 'I feed the people!'",
                next: "ergot_scare",
                effect: (s) => { s.suspicion -= 5; } // Essential worker
            },
            {
                text: "Bribe them to look the other way.",
                next: "bribed_recruiters",
                effect: (s) => { s.money -= 40; s.suspicion += 10; }
            },
            {
                text: "Volunteer for the front.",
                next: "game_over_war",
                effect: (s) => { }
            }
        ]
    },
    bribed_recruiters: {
        text: "They take your last heavy coins. 'We saw no one here,' they laugh. You are safe from the front, but poor.",
        smell: "Cheap wine.",
        sound: "Coins clinking.",
        choices: [{ text: "Back to the oven.", next: "ergot_scare" }]
    },
    game_over_war: {
        text: "You march to the Vendée. In the mud and rain, you catch a fever before ever firing a shot. You die for the Republic, forgotten.",
        smell: "Mud and rot.",
        sound: "Rain on a tent.",
        choices: [{ text: "Restart", next: "start", restart: true }]
    },
    ergot_scare: {
        text: "Spring 1794. The rye shipment looks strange. Dark, spur-like growths on the grain. It might be Ergot. If you bake this, people will go mad or die.",
        smell: "Musty, sweet rot.",
        sound: "Flies buzzing.",
        choices: [
            {
                text: "Throw it out. (Starvation risk)",
                next: "robsepierre_fall",
                effect: (s) => { s.hunger += 30; s.money -= 10; }
            },
            {
                text: "Bake it anyway. People are starving.",
                next: "poisoned_customers",
                effect: (s) => { s.money += 30; s.suspicion += 50; }
            }
        ]
    },
    poisoned_customers: {
        text: "Your customers return screaming of fire in their limbs. They dance in the streets, hallucinating. The Section arrests you for poisoning the people.",
        smell: "Vomit.",
        sound: "Manic laughter.",
        choices: [{ text: "To the Razor.", next: "game_over_guillotine" }]
    },
    robsepierre_fall: {
        text: "Thermidor (July) 1794. The heat is unbearable. The Terror has consumed itself. **Robespierre** himself has been arrested. The streets are chaotic. One last checkhouse stands between you and survival.",
        smell: "Heat and dust.",
        sound: "Confused shouting. 'Down with the Tyrant!'",
        choices: [
            {
                text: "Stay inside and wait it out.",
                next: "survival_ending",
                effect: (s) => { s.hunger += 10; }
            },
            {
                text: "Join the mob against Robespierre.",
                next: "chaos_ending",
                effect: (s) => { s.suspicion -= 20; }
            }
        ]
    },
    survival_ending: {
        text: "**VICTORY**. The next day, Robespierre is executed. The Terror ends. You unlock your door. You are thin, poor, and shaken, but you still have your head. You are a survivor of the French Revolution.",
        smell: "Fresh morning air.",
        sound: "Birds singing. Real silence.",
        choices: [{ text: "Play Again", next: "start", restart: true }]
    },
    chaos_ending: {
        text: "**VICTORY**. You scream with the rest of them. You watch the Incorruptible fall. You have survived by becoming part of the machine. But you survived.",
        smell: "Sweat and victory.",
        sound: "Cheers.",
        choices: [{ text: "Play Again", next: "start", restart: true }]
    },
    game_over_guillotine: {
        text: "The National Guard drags you away. You are accused of hoarding and counter-revolutionary activities. The trial is short. The blade is sharp.",
        smell: "Iron and blood.",
        sound: "The roar of the crowd. The heavy thud of the blade.",
        choices: [
            { text: "Restart", next: "start", restart: true }
        ]
    },
    game_over_starve: {
        text: "You collapse in the street, too weak to move. The revolution marches on without you.",
        smell: "Rotting refuse.",
        sound: "Your own fading heartbeat.",
        choices: [
            { text: "Restart", next: "start", restart: true }
        ]
    }
};

// --- Core Engine ---

function updateStats() {
    dom.money.textContent = state.money;
    dom.hungerBar.style.width = `${Math.min(state.hunger, 100)}%`;
    dom.suspicionBar.style.width = `${Math.min(state.suspicion, 100)}%`;
    dom.inventory.textContent = state.inventory.join(", ");

    // Check Endings
    if (state.suspicion >= 100) {
        renderScenario("game_over_guillotine");
        return true;
    }
    if (state.hunger >= 100) {
        renderScenario("game_over_starve");
        return true;
    }
    return false;
}

function renderScenario(id) {
    const node = scenarios[id];
    if (!node) {
        console.error("Missing node:", id);
        return;
    }

    // Update Sensory
    if (node.smell) dom.smell.textContent = node.smell;
    if (node.sound) dom.sound.textContent = node.sound;

    // Update Text
    dom.story.innerHTML = node.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    dom.story.classList.remove('fade-in');
    void dom.story.offsetWidth; // trigger reflow
    dom.story.classList.add('fade-in');

    // Generate Choices
    dom.choices.innerHTML = '';

    // Check if game over logic triggered (unless we ARE in a game over node)
    if (!id.startsWith("game_over") && updateStats()) return;
    updateStats(); // Normal update

    if (node.choices) {
        node.choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.className = "choice-btn";
            btn.textContent = choice.text;
            btn.onclick = () => handleChoice(choice);
            dom.choices.appendChild(btn);
        });
    }
}

function handleChoice(choice) {
    if (choice.restart) {
        resetGame();
        renderScenario(choice.next);
        return;
    }

    if (choice.effect) {
        choice.effect(state);
    }

    state.history.push(choice.text);
    renderScenario(choice.next);
}

function resetGame() {
    state.money = 50;
    state.hunger = 10;
    state.suspicion = 0;
    state.inventory = ["Stale Bread", "Baker's Apron"];
    state.day = 1;
    state.history = [];
}

// Start Game
renderScenario('start');
