/* All editable gang content lives here: group name, tagline, about text, members,
   photo paths, descriptions, birthday dates, and friendship quotes. */
export const GANG_DATA = {
  groupName: "Group Name Loading",
  tagline: "Eight besties. One group chat. Absolutely no plans that start on time.",
  introParagraphs: [
    "Some friendships begin with a hello. Ours probably began with somebody saying, “Are we actually going?” and eight people replying “On the way” from home.",
    "We're a very serious gang of snack enthusiasts, memory collectors and professional laugh-until-it-hurts specialists. Plans are optional; showing up for each other never is.",
    "This little corner of the internet is for the people and all the birthdays we absolutely promise not to forget (this time)."
  ],
  // The 8 Original Founding Members (Real Names only — no nicknames)
  members: [
    { name: "Praveenkumar G", nickname: "Praveenkumar G", photo: "images/praveenkumar.jpg", about: "Dependable when it counts, funny when it doesn't, and always ready to turn a normal hangout into a story we'll retell forever.", birthday: "1998-01-15", initials: "PG", color: "coral", role: "Original Founder", founderNumber: 1 },
    { name: "Anuprithiga A", nickname: "Anuprithiga A", photo: "images/anuprithiga.jpg", about: "Small in size, enormous in heart. Brings the big energy, the best reactions and the kind of loyalty every gang needs.", birthday: "1998-03-22", initials: "AA", color: "lilac", role: "Original Founder", founderNumber: 2 },
    { name: "Priyadharshini S", nickname: "Priyadharshini S", photo: "images/priyadharshini-s.jpg", about: "A walking dose of sunshine with a laugh that spreads faster than a group-chat rumour. Makes every get-together ten times better.", birthday: "1998-05-07", initials: "PS", color: "yellow", role: "Original Founder", founderNumber: 3 },
    { name: "Abishek Ragul S", nickname: "Abishek Ragul S", photo: "images/abishek-ragul.jpg", about: "Good vibes, legendary one-liners and an uncanny talent for being right where the snacks are.", birthday: "1998-07-19", initials: "AR", color: "mint", role: "Original Founder", founderNumber: 4 },
    { name: "Mounidharan V", nickname: "Mounidharan V", photo: "images/mounidharan.jpg", about: "Soft-hearted, big-hug energy and always there when a friend needs backup. The gang's unofficial comfort blanket.", birthday: "1998-09-11", initials: "MV", color: "sky", role: "Original Founder", founderNumber: 5 },
    { name: "Priyadharshini V", nickname: "Priyadharshini V", photo: "images/priyadharshini-v.jpg", about: "A little fizzy, a lot of fun. Can lift the mood in seconds and somehow remembers every tiny detail everyone else forgot.", birthday: "1998-10-28", initials: "PV", color: "pink", role: "Original Founder", founderNumber: 6 },
    { name: "Kalaiarasan T", nickname: "Kalaiarasan T", photo: "images/kalaiarasan.jpg", about: "Always up for a game, a laugh or a spontaneous plan that may or may not have been thought through.", birthday: "1998-11-06", initials: "KT", color: "orange", role: "Original Founder", founderNumber: 7 },
    { name: "Swathi DR", nickname: "Swathi DR", photo: "images/swathi.jpg", about: "Three times the fun, triple the stories, and exactly the friend you want in your corner. Keeps the gang firing on all cylinders.", birthday: "1998-12-17", initials: "SD", color: "blue", role: "Original Founder", founderNumber: 8 }
  ],
  // Extended / Extra Gang Members added along the journey
  extendedMembers: [
    { name: "Dinesh Kumar R", nickname: "Dinesh Kumar R", photo: "images/dinesh.jpg", about: "Joined the chaos and fit right in from day one. Master of spontaneous road trips and late night drives.", birthday: "1999-02-14", initials: "DK", color: "cyan", role: "Extended Member", joined: "2021" },
    { name: "Kavya M", nickname: "Kavya M", photo: "images/kavya.jpg", about: "The planner who tries (and fails) to make plans start on time. Essential energy for every outing.", birthday: "1999-06-25", initials: "KM", color: "pink", role: "Extended Member", joined: "2022" },
    { name: "Suresh P", nickname: "Suresh P", photo: "images/suresh.jpg", about: "Chief photographer, playlist curator and the one who always remembers to bring the speaker.", birthday: "1998-08-30", initials: "SP", color: "green", role: "Extended Member", joined: "2023" }
  ],
  // Friendship quotes
  quotes: [
    "Friends are the family you choose — and the group chat you can't mute.",
    "A good friend knows all your stories. A best friend helped you make them.",
    "Friendship is finding someone who laughs at the same nonsense.",
    "Life's better when your favourite people are only one voice note away.",
    "Good friends make the good times better and the hard times lighter.",
    "Real friends don't let you do silly things alone.",
    "The best kind of therapy comes with snacks and your friends.",
    "A friend is someone who saves you a seat — and sends you the menu.",
    "Side by side or miles apart, the gang stays close at heart.",
    "Friends turn ordinary days into the stories you tell forever.",
    "A little laughter, a lot of loyalty, and friends for life.",
    "Friendship: agreeing that the plan is “let's see” and showing up anyway.",
    "There's no Wi-Fi like the connection between old friends.",
    "A true friend remembers your coffee order and your embarrassing phase.",
    "The best souvenirs are the memories you make together.",
    "Friends make the world feel a little less serious.",
    "One friend can change your whole day; a whole gang can change your life.",
    "The best conversations start with “you won't believe what happened.”",
    "Good friends are like stars: you don't always see them, but they're always there.",
    "Some friendships just click — then refuse to stop talking.",
    "Together is our favourite place to be.",
    "A friend knows the song in your heart and sings it back when you forget the words."
  ]
};

if (typeof window !== 'undefined') {
  window.GANG_DATA = GANG_DATA;
}

export default GANG_DATA;
