# Siivousvaraukset

Pieni React- ja TypeScript-sovellus siivousvarausten hallintaan.

## Käynnistä paikallisesti

```sh
npm install
npm run dev
```

Avaa Viten tulostama paikallinen osoite selaimessa.

## Käyttö

Jos sovellusta avatessa ei ole tulevia varauksia ilman siivoojaa, sovellus lisää kaksi esimerkkivarausta. Voit valita niille siivoojan tai perua ne.

Avaa **Uusi varaus** ja valitse siivouskohde ja aika. Tulevat varaukset, joille ei ole valittu siivoojaa, näkyvät pääpaneelissa. Sivupaneelissa näkyvät kaikki siivoojat ja siivoustilaukset alkamisajan mukaan vanhimmasta uusimpaan. Varaukset ja siivoojavalinnat tallentuvat selaimeen.

Sivupaneeli näyttää kunkin siivoojan varatut tunnit ja tallennetun enimmäistuntimäärän. Varatut tunnit lasketaan siivoojalle osoitettujen varausten kestoista. Varauksen peruminen vähentää sen tunnit summasta.
