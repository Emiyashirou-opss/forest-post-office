export interface LocalizedDialogueText {
  intro: readonly string[];
  outro: readonly string[];
  failLine: string;
}

/**
 * Line-for-line English translations for all 35 levels in `STORY_SCRIPTS`.
 * Speaker IDs and emotion tags remain single-sourced in `storyScripts.ts`.
 */
export const STORY_SCRIPTS_EN: Record<string, LocalizedDialogueText> = {
  // ================= STAGE 0: Camp Start · Chief Hawke =================
  's0-l1': {
    intro: [
      'Hoo-hoo! Big trouble, Tuantuan! A wild gust blew away all seven station postbags last night!',
      'Whoa?! And I only just got my apprentice cap yesterday!',
      'Easy now, deep breath. Rest both index fingers lightly on the F and J bumps, like birds landing on a branch.',
      'Found the bumps! My wrists feel steadier already!',
      'Good kid. This first warm-up note sits right outside the tent. Go slow, hit accurately, and we will stamp it shut.',
    ],
    outro: [
      'Thump! Your very first camp postmark — crisp, clean, and unhurried!',
      'So I do not need to race the clock! My fingers really learn where the keys live!',
    ],
    failLine: 'No rush at all. Return to F and J, hit 85% accuracy, and this stamp is yours.',
  },
  's0-l2': {
    intro: [
      'The wind scattered the cabin word tags, though luckily they are all home-row regulars.',
      'On it! I will not let the spacebar feel lonely!',
    ],
    outro: [
      'Such an even rhythm — even the campfire is crackling along to your beat.',
      'Hehe, what else is hiding in the pile?',
    ],
    failLine: 'Ease off the throttle and watch the next letter. Let us try once more.',
  },
  's0-l3': {
    intro: [
      'Huh, this salad grocery list blew into the bag too... extra salsa for Dad?',
      'Haha, menu or not, I will copy it down neat and tidy!',
    ],
    outro: [
      'Reading it made me hungry... remember, typing is like tossing salad: steady hands make it great.',
      'That is the coziest analogy ever, Chief!',
    ],
    failLine: 'No worries — tap Backspace to tidy a slip and copy it again smoothly.',
  },
  's0-l4': {
    intro: [
      'Last fixed letter at camp! Finish this and we are ready to head down Pine Trail.',
      'Our very first postcard — I am going to stamp it spotless!',
    ],
    outro: [
      'Heh, your home-row roots have already begun to sprout.',
      'Does that mean we can hoist our postbag and set off?',
    ],
    failLine: 'Almost tied the bag shut! Relax your shoulders and run through it once more.',
  },
  's0-l5': {
    intro: [
      'Hold on! Another gust shuffled a few draft slips — time for a surprise check you cannot memorize!',
      'Whoa, it changes every time I open it? Better keep my eyes wide open!',
      'Real skill never minds a shuffle. Clear this and the first camp postbag is yours to keep!',
    ],
    outro: [
      'Splendid! The Camp Start Postbag is sealed tight and officially in your care!',
      'Hooray! My very first recovered postbag!',
      'Ahead lies Pine Trail — Chestnut the impatient squirrel is already running circles around the pines.',
      'I am heading right out to help her sort things out!',
    ],
    failLine: 'Shuffled slips always test your eyes. Catch your breath, slow down slightly, and you have got this.',
  },

  // ================= STAGE 1: Pine Trail · Chestnut =================
  's1-l1': {
    intro: [
      'Tuantuan, help! I ran too fast with my pinecones and my whole letter bag exploded across the pines!',
      'Whoa, sun, tree, bird everywhere... just how many short words were you carrying?!',
      'Hehe, at least they are tiny 3-to-5-letter friends — no capitals and no punctuation!',
      'With the colored finger zones below, this is the best chance to meet all 26 letters.',
      'Counting on you! I will crack a pinecone over here and cheer you on!',
    ],
    outro: [
      'Whoa! Your hands are quicker than my paws cracking pinecone shells!',
      'Phew, one pouch packed! More pages are still scattered down the trail.',
    ],
    failLine: 'Eek, do not panic — even I tangle my left and right paws! Let us gather them again slowly.',
  },
  's1-l2': {
    intro: [
      'This stack is the postman satchel checklist — pen and ink nearly rolled into the moss!',
      'Leave it to me. Every word goes back into a dry, crisp envelope.',
    ],
    outro: [
      'Not a single drop of ink spilled — and it still smells pine-fresh!',
      'You have got quite the nose, Chestnut.',
    ],
    failLine: 'So close to sealing it! Glance at the colored keyboard zones and give it another go.',
  },
  's1-l3': {
    intro: [
      'Next up is the forest resident roll call — deer, frog, fox, and owl all got jumbled together.',
      'Perfect chance to say hello to everybody!',
    ],
    outro: [
      'Not a single critter missed! Once the post office is fixed, nut party on me!',
      'Count me in!',
    ],
    failLine: 'Oops, the little deer hopped away too fast — let us call the roll once more!',
  },
  's1-l4': {
    intro: [
      'Uh-oh! Tricky hide-and-seek letters like q, j, z, and x are lurking in the corners!',
      'Wherever they hide, I will light them up!',
    ],
    outro: [
      'All 26 letters accounted for — not a single one missing!',
      'Reaching the top and bottom rows feels smoother already.',
    ],
    failLine: 'Those rare letters really are sneaky. Aim calmly and you will catch them all!',
  },
  's1-l5': {
    intro: [
      'Wait! A fresh breeze blew in a handful of leaves scribbled with brand-new shuffled words!',
      'Haha, guess we have to sort Chestnut\'s bag live before we can knot the string.',
      'All on you, courier Tuantuan!',
    ],
    outro: [
      'Amazing! The Pine Trail Postbag is plump and full — take this big pinecone as a thank-you!',
      'Postbag number two in the bag! Thanks, Chestnut!',
      'Follow the flagstone path up to Breeze Hill. Fluffy is staring at a tangle of kite letters.',
      'On my way to help her seal them up!',
    ],
    failLine: 'Cheeky wind! Straighten your cap and sort this batch once more.',
  },

  // ================= STAGE 2: Breeze Hill · Fluffy =================
  's2-l1': {
    intro: [
      'Baa... good morning, Tuantuan. The wind scattered my morning notes across the hillside.',
      'Do not worry, Fluffy — I will write every sentence back neat and clean!',
      'We are writing full short sentences now: hold Shift for capitals, and do not forget the periods...',
      'Got it! Left-hand letter pairs with Right Shift, right-hand letter pairs with Left Shift!',
      'What a gentle rule. Please look after this morning letter for the little bird.',
    ],
    outro: [
      'Oh, every period is round as a dewdrop — so soothing to read.',
      'Even the breeze seemed to pause softly at each comma.',
    ],
    failLine: 'Take it gently, baa. Just follow the bright orange Shift key hint.',
  },
  's2-l2': {
    intro: [
      'This thank-you letter goes to Chestnut for the sweet pears she brought me.',
      'Got it! I will tie every comma and period neatly in place.',
    ],
    outro: [
      'When Chestnut reads this, her tail will puff up like a happy cloud.',
      'No doubt about it!',
    ],
    failLine: 'No rush at all — count softly like sheep and tap it once more.',
  },
  's2-l3': {
    intro: [
      'Two white kites soared so high over the hill that I wrote the moment into a letter.',
      'Let me catch a little of that breeze through the words!',
    ],
    outro: [
      'What steady breathing — the kite strings did not tangle once.',
      'Linking short sentences together feels so natural now!',
    ],
    failLine: 'Just a tiny knot in the string — untangle it and try again.',
  },
  's2-l4': {
    intro: [
      'The sun is dipping behind the pines. Let us press an orange stamp onto this sunset letter.',
      'Last fixed note of Breeze Hill — I will keep every line tidy!',
    ],
    outro: [
      'So pretty... as if we folded the evening glow right inside the envelope.',
      'Ready for the hillside breeze quiz!',
    ],
    failLine: 'Give the sunset one extra minute — calm and accurate wins the stamp.',
  },
  's2-l5': {
    intro: [
      'Oh my, a breeze flipped several fresh memos out of order — time to piece sentences live!',
      'The harder the breeze blows, the steadier my capitals and periods get!',
      'Then I will ring the little hillside bell for you.',
    ],
    outro: [
      'Ding-a-ling! The Breeze Hill Postbag is sealed! Please keep this daisy bookmark.',
      'Ooh, it smells sweet! Next stop is that arched wooden bridge, right?',
      'Mm-hm! Dudu the otter is repairing it. She grumbles a lot, though she has the warmest heart.',
      'All right! Across the bridge to meet the master builder!',
    ],
    failLine: 'No worries, baa — wait for the wind to calm and try again. The daisy stays yours.',
  },

  // ================= STAGE 3: Brook Bridge · Dudu =================
  's3-l1': {
    intro: [
      'Hey, your cap is crooked! New courier? I just swapped these planks — watch your step.',
      'Hehe, hi Master Dudu! I am looking for the fourth postbag by the brook.',
      'Lucky you, I fished it out from behind the pier. Trouble is, it is packed with sneaky q, z, x, j, and k words!',
      'Plus mid-sentence proper nouns. Tougher than little memos — start with the bridge jazz picnic draft and show me.',
      'My ring fingers and pinkies could use the stretch — bring it on!',
    ],
    outro: [
      'Tch, jazz and quiz did not trip you up once? ...Alright, you have got some chops!',
      'Was that a compliment in disguise, Master Dudu?',
    ],
    failLine: 'Told you j, z, q, x, and k bite! Eye the keycaps and take another swing.',
  },
  's3-l2': {
    intro: [
      'Second note is my bridge toolbox inventory — sixty zinc bolts and one sneaky hex key.',
      'Watch me match every nut and letter right into place!',
    ],
    outro: [
      'Clack! Fits tighter than my own mortise-and-tenon joints.',
      'Haha, compliments are getting easier for you!',
    ],
    failLine: 'That hex key is fiddly — slow half a beat and it slots right in.',
  },
  's3-l3': {
    intro: [
      'This one is Baker Quinn\'s jam and spice parcel. Watch your eyes on quince and juniper.',
      'I can practically smell ginger fizz and toasted tarts!',
    ],
    outro: [
      'Caught every colon and apostrophe too. Here, earn yourself a dried-fish mint.',
      'Thanks — wait, why does a mint taste like dried fish?!',
    ],
    failLine: 'Just dripped a drop of sealing wax — wipe the page clean and copy it again.',
  },
  's3-l4': {
    intro: [
      'Last fixed sheet: my creekside sketchbook from while the plank paint dried — kingfisher, fox kit, and canvas pack.',
      'Pinkies warmed up — ready to reel it in!',
    ],
    outro: [
      'Not bad! Those rare keys clicked so crisply I feel like driving two more rivets.',
      'Just the bridge random check left!',
    ],
    failLine: 'The rocky rapids trail is bumpy — ease your pace and roll straight through.',
  },
  's3-l5': {
    intro: [
      'Hold it — bridge inspection! I mixed your weak keys straight into a random stream.',
      'Whoa, custom-targeted drills too?!',
      'Obviously — a builder only reinforces the loosest nails. Finish this and the bag is yours.',
    ],
    outro: [
      'Fine work! The Brook Bridge Postbag is yours — take this shiny brass nut as a lucky charm.',
      'More than halfway home! Thanks, Master Dudu!',
      'South past the bridge stands the Lighthouse. Jojo guards the longest letters in the forest — look ahead!',
      'Roger that! Fingers steady and moving out!',
    ],
    failLine: 'No shortcuts on a bridge check. Catch your breath and nail it on the next pass!',
  },

  // ================= STAGE 4: Lighthouse · Jojo =================
  's4-l1': {
    intro: [
      'Phew — crisp sea breeze. Welcome to the Long-Haul Lighthouse, rookie courier.',
      'Ahoy, Captain Jojo! I heard the letters here are... really, really long?',
      'Mm-hm. The fifth postbag carries distant tales and keeper logs — roughly eight hundred characters apiece.',
      'Stop chasing single letters. Let your eyes drift half a step ahead, like spotting a course through a spyglass.',
      'Looking ahead! Just like navigating by lighthouse beam!',
    ],
    outro: [
      'Smooth docking. A full foggy-tower log, and your breathing stayed completely calm.',
      'Halfway through, I could practically see the warm amber beam sweeping the mist!',
    ],
    failLine: 'Long voyages are not sprints. Drop your shoulders, cruise steadily, and set sail again.',
  },
  's4-l2': {
    intro: [
      'This note traces the old stone steps up to the tower — a neat reminder to keep a walking pace.',
      'Then I will step out steady and calm.',
    ],
    outro: [
      'Gentle rhythm — as even as waves rolling back from shore.',
      'My endurance definitely ticked up a notch!',
    ],
    failLine: 'Long walks call for short breathers. Accuracy beats sprinting every time.',
  },
  's4-l3': {
    intro: [
      'A reply from the harbor postmaster across the bay, packed with decades of careful sorting habits.',
      'Spyglass polished and locked on!',
    ],
    outro: [
      'Shipshape — not even the toughest long words splashed a drop.',
      'One last long letter left in this stack!',
    ],
    failLine: 'When fog rolls in, cut your speed slightly and read through calmly.',
  },
  's4-l4': {
    intro: [
      'This letter is about why long notes are worth writing slowly — tailor-made for right now.',
      'Time to read the winter letter north right through my fingertips!',
    ],
    outro: [
      'You can officially steer an eight-hundred-character passage with poise.',
      'Only the unscripted sea-chart run remains!',
    ],
    failLine: 'Long letters only look tall from afar — one word at a time always reaches shore.',
  },
  's4-l5': {
    intro: [
      'Fresh chart off the tower deck — over a hundred dynamic random words. Pure endurance, zero memory.',
      'Eyes ahead, shoulders down... SS Tuantuan setting sail!',
      'I will light the warm golden lantern just for you.',
    ],
    outro: [
      'Splendid voyage! The Lighthouse Postbag is yours — keep this golden compass pendant for the road.',
      'I even tamed the dreaded long paragraphs!',
      'North waits Echo Market, loud as ever — Citrus the fox speaks in ten quotes and question marks a minute.',
      'Sounds like a tap-dance for my pinkies! Anchors aweigh!',
    ],
    failLine: 'Headwind was a touch stiff. Reef half a sail and you will dock clean next run.',
  },

  // ================= STAGE 5: Echo Market · Citrus =================
  's5-l1': {
    intro: [
      '"Hey! Look who walked in!" "Could it be the legendary courier Tuantuan?!"',
      'Whoa, Citrus — do you actually speak in quotation marks and exclamation points?!',
      'Hehe, welcome to the loudest square in the forest! The sixth postbag sits right behind my stall —',
      'Packed to the brim with lively chatter: quotes, questions, bangs, apostrophes, and dashes flying everywhere!',
      'Follow the glowing orange Shift key and stay cool! Bring on the mixed-up market crates!',
    ],
    outro: [
      '"My stars! Not a single crooked quote!" — Give it up for the little courier!',
      'Whoa, alternating left and right Shift felt super satisfying!',
    ],
    failLine: '"Hold on, no rushing!" Quotes love dancing with Left Shift — one more spin and you will nail it!',
  },
  's5-l2': {
    intro: [
      'Urgent note on the last express mail cart — watch the time colons and impatient questions!',
      'Catching the mail cart means fast, sharp, and steady!',
    ],
    outro: [
      'Delivered right before the brass bell chimed!',
      'My heart actually sped up reading that one!',
    ],
    failLine: 'Next cart pulls in soon — lock onto the colons and quotes and run it again!',
  },
  's5-l3': {
    intro: [
      'Grandma Owl is calling over the speaking tube — do not miss the warmth inside those apostrophes and bangs.',
      '"Drink hot broth, not just crunchy biscuits!" I will type that line extra carefully!',
    ],
    outro: [
      'Makes me want to ship a basket of jam home to Mama Fox across the ridge.',
      'Dense punctuation has a cozy rhythm of its own.',
    ],
    failLine: 'Just a gust through the tube — redial and chat again!',
  },
  's5-l4': {
    intro: [
      'The old badger under the tea stall awning is still griping about riddle fourteen — transcribe every word!',
      'Double dashes and quotation marks — bring them on!',
    ],
    outro: [
      'Haha, crisper than our market brass bells!',
      'Only the market\'s random chatter rush left!',
    ],
    failLine: 'Riddle fourteen really is stubborn — catch your breath and give it another round!',
  },
  's5-l5': {
    intro: [
      '"One extra-punctuated stew, please!" Fresh shoppers just flooded in with random quotes and parentheses!',
      'Fire away! Both Shift keys are warmed up!',
      'Clear this punctuation gauntlet and the sixth postbag is straight across the counter!',
    ],
    outro: [
      'Sold! The Echo Market Postbag is wrapped tight — take this wax-seal quill for your signature!',
      'Six postbags recovered! Only one to go!',
      'Hurry east to Gear Shop — Master Ironink only needs the final data sheets to restart the bell-tower sorter!',
      'Final stop — full speed to Gear Shop!',
    ],
    failLine: '"The customer is still waiting!" Ease off half a beat, tuck those brackets in, and serve again!',
  },

  // ================= STAGE 6: Gear Shop · Ironink =================
  's6-l1': {
    intro: [
      '...Hmph. Six bags recovered already? Tougher than you look, kid.',
      'Master Ironink! I brought every letter the townsfolk trusted me with. Ready to restart the clocktower sorter?',
      'Easy. The final bag sits locked in my drawer — gears, dollars, percents, timestamps, and version tags.',
      'Machines are not poetry; one stray decimal or # jams a tooth. Start by auditing this invoice!',
      'Number row and symbol keys reporting for duty — zero errors!',
    ],
    outro: [
      '...Clean. $420.50 to the cent, plus every @ email and # ledger tag matched.',
      'I think the clocktower just clicked awake!',
    ],
    failLine: 'Misaligned gears throw sparks. Follow the top-row hints and recalculate steadily.',
  },
  's6-l2': {
    intro: [
      'Shop close stamp stock sheet — slashes, decimals, and sign marks packed elbow to elbow. Do not blink.',
      'Decimals and percent signs landing right on mark!',
    ],
    outro: [
      'Hmph. Precision fine enough to make a watchmaker nod.',
      'The waterwheel is spinning lighter already!',
    ],
    failLine: 'Off by half a hair still jams the tooth. Re-align and run it again.',
  },
  's6-l3': {
    intro: [
      'Repair sheet packed with v2.14.3 tags and spring gauges. The sorter ignites off this log.',
      'Roger — verifying repair log #412!',
    ],
    outro: [
      '"Zero jams!" — Hear that? The main gears just meshed!',
      'Awesome! Two steps left until the whole forest has mail again!',
    ],
    failLine: 'Log checksum failed. Breathe steady and enter it once more.',
  },
  's6-l4': {
    intro: [
      'Final fixed sheet: October upkeep budget and route schedule. Clear this and we throw the master breaker.',
      'Final pass — total focus!',
    ],
    outro: [
      'Every fixed ledger filed. Ready for the badge, official courier?',
      'Ready! Bring on the final ignition code!',
    ],
    failLine: 'Hold off on the breaker — lock in that last set of numbers accurately first.',
  },
  's6-l5': {
    intro: [
      'Final checksum live by the switch: digits, currency, timestamps, percents, and acronyms all shuffled!',
      'Every stop from Camp Start put posture, stamina, quotes, and numbers right in your fingertips.',
      'Mm! Everyone is listening for the tower bell — Tuantuan, launching!',
    ],
    outro: [
      'DING — DONG — RUMBLE! ...The forest clocktower sorter is turning again!!',
      'Whoa! Look outside — colorful envelopes are streaming out on sunbeams to every corner of the woods!',
      'Chief Hawke left this Official Gold Courier Badge with me for you. Seven bags, not one letter lost.',
      'Thank you, Master! Thank you Chief, Chestnut, Fluffy, Dudu, Jojo, and Citrus!',
      'Now, now, dry those eyes. Drop by the Archive anytime for finance briefs, or chase all 105 golden stars!',
    ],
    failLine: 'The breaker is still warm. Rest ten seconds and drive that final checksum clean through.',
  },
};
