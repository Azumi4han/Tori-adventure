import random

riddles = {
    "Olen tuhansien järvien maan päälentokenttä, ja täältä alkaa usein matka Aasiaan. Mikä lentokenttä olen?": "Helsinki Vantaa Airport",
    "Otan vieraat vastaan napapiirillä ja olen Joulupukin naapuri. Mikä lentokenttä olen?": "Rovaniemi Airport",
    "Sijaitsen pohjoisessa teknologiakaupungissa, jossa rakastetaan elektroniikkaa ja IT-alaa. Mikä lentokenttä olen?": "Oulu Airport",
    "Olen lähellä Suomen vanhaa pääkaupunkia ja Itämerta. Mikä lentokenttä olen?": "Turku Airport",
    "Palvelen teollisuuskaupunkia ja pidän rock-festivaaleista. Mikä lentokenttä olen?": "Tampere-Pirkkala Airport",
    "Olen kuningaskunnan päälentokenttä ja kannan pääkaupungin nimeä. Mikä lentokenttä olen?": "Stockholm-Arlanda Airport",
    "Olen pieni, mutta sijaitsen melkein keskellä pääkaupunkia. Mikä lentokenttä olen?": "Stockholm-Bromma Airport",
    "Olen toiseksi suurimman kaupungin ja merisataman ilmaportti. Mikä lentokenttä olen?": "Gothenburg-Landvetter Airport",
    "Sijaitsen kaukana pohjoisessa, lähellä kaivoksia ja revontulia. Mikä lentokenttä olen?": "Kiruna Airport",
    "Olen lähellä siltaa, joka johtaa Tanskaan. Mikä lentokenttä olen?": "Malmö Sturup Airport",
    "Olen vuonojen maan päälentokenttä. Mikä lentokenttä olen?": "Oslo Airport, Gardermoen",
    "Sijaitsen kaupungissa, jossa sataa usein ja vuonot alkavat. Mikä lentokenttä olen?": "Bergen Airport, Flesland",
    "Olen lähellä historiallista viikinkikaupunkia. Mikä lentokenttä olen?": "Trondheim Airport, Værnes",
    "Olen kaukana napapiirin takana ja näen usein revontulia. Mikä lentokenttä olen?": "Tromsø Airport, Langnes",
    "Palvelen Norjan öljypääkaupunkia. Mikä lentokenttä olen?": "Stavanger Airport, Sola",
    "Olen merenneidon maan päälentokenttä. Mikä lentokenttä olen?": "Copenhagen Kastrup Airport",
    "Olen lähellä LEGO-maailmaa. Mikä lentokenttä olen?": "Billund Airport",
    "Sijaitsen maan pohjoisosassa Limvuonon lähellä. Mikä lentokenttä olen?": "Aalborg Airport",
    "Olen lähellä maan toiseksi suurinta kaupunkia ja yliopistoja. Mikä lentokenttä olen?": "Aarhus Airport",
    "Sijaitsen saarella Itämeressä. Mikä lentokenttä olen?": "Bornholm Airport",
}

def return_question():
    question = random.choice(list(riddles.keys()))
    correct_answer = riddles[question]
    return question, correct_answer
