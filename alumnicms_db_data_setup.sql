USE `alumnicms`;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `cikkek`;
TRUNCATE TABLE `privatadatok`;
TRUNCATE TABLE `szaktanulok`;
TRUNCATE TABLE `osztalytartozas`;
TRUNCATE TABLE `osztalyok`;
TRUNCATE TABLE `szemely`;
TRUNCATE TABLE `szakok`;
SET FOREIGN_KEY_CHECKS = 1;


-- --------------------------------------------------------
-- 1. SZAKOK
-- --------------------------------------------------------
INSERT INTO `szakok` (`Id`, `Nev`) VALUES
(1, 'Szoftverfejlesztő és -tesztelő'),
(2, 'Informatikai rendszer- és alkalmazás-üzemeltető technikus'),
(3, 'Műszaki informatikus'),
(4, 'Grafikus és webtervező'),
(5, 'Gazdasági informatikus');

-- --------------------------------------------------------
-- 2. SZEMÉLY (Tanárok és Diákok magyar telefonszámmal)
-- --------------------------------------------------------
INSERT INTO `szemely` (`Id`, `Keresztnev`, `Vezeteknev`, `Email`, `Telefonszam`, `Jelszo`, `JelszoSalt`, `SzuletesiIdo`, `Lakcim`, `Iranyitoszam`, `Varos`, `Orszag`, `VegzesEve`, `Szerepkor`) VALUES
-- Tanárok
(1, 'Kovács', 'János', 'kovacs.janos@iskola.hu', '36301112233', '$argon2id$v=19$m=64,t=3,p=4$a2FEVEwxNnZDbkFCa0NRdQ$Wxjl1o/WDiYgtfeHMr7MfQ', 'kaDTL16vCnABkCQu', '1978-04-12', 'Fő út 12.', 8900, 'Zalaegerszeg', 'Magyarország', NULL, 'TANAR'),
(2, 'Tóth', 'Éva', 'toth.eva@iskola.hu', '36202223344', '$argon2id$v=19$m=64,t=3,p=4$a1didElmeXZBdkZwSjBERA$q29WeXI7t++ZVEB1raO/6A', 'kWbtIfyvAvFpJ0DD', '1982-09-25', 'Kossuth Lajos utca 45.', 8900, 'Zalaegerszeg', 'Magyarország', NULL, 'TANAR'),

-- Diákok / Öregdiákok
(3, 'Nagy', 'Péter', 'nagy.peter@gmail.com', '36303334455', '$argon2id$v=19$m=64,t=3,p=4$ZmZOcG14dUoweVFhdUtqWg$WgVbBNCWGf+Lq+q4pHQsdQ', 'ffNpmxuJ0yQauKjZ', '2002-03-15', 'Petőfi Sándor utca 8.', 8900, 'Zalaegerszeg', 'Magyarország', 2021, 'DIAK'),
(4, 'Szabó', 'Anna', 'szabo.anna@freemail.hu', '36704445566', '$argon2id$v=19$m=64,t=3,p=4$elRwa0QyQVZLZGNQYTc1NA$qejJ3cbAxGvGhOtyVEdGtQ', 'zTpkD2AVKdcPa754', '2003-07-22', 'Deák Ferenc tér 3.', 8900, 'Zalaegerszeg', 'Magyarország', 2022, 'DIAK'),
(5, 'Kiss', 'Balázs', 'kiss.balazs@outlook.com', '36205556677', '$argon2id$v=19$m=64,t=3,p=4$Z2tmSW9EVTlCNFhiMThPNg$D25MsWPEx3u2g5ZJ/HJjhQ', 'gkfIoDU9B4Xb18O6', '2001-11-05', 'Ady Endre utca 14.', 8800, 'Nagykanizsa', 'Magyarország', 2020, 'DIAK'),
(6, 'Horváth', 'Dóra', 'horvath.dora@gmail.com', '36306667788', '$argon2id$v=19$m=64,t=3,p=4$ZUtueDNSU3RmbmZxaW93MQ$nH3Fh0mdRb52BzXhOYYLgg', 'eKnx3RStfnfqiow1', '2003-01-30', 'Béke sugárút 50.', 8900, 'Zalaegerszeg', 'Magyarország', 2022, 'DIAK'),
(7, 'Varga', 'Gábor', 'varga.gabor@yahoo.com', '36707778899', '$argon2id$v=19$m=64,t=3,p=4$cUY3YjVsVjI1QTF0VE9VTA$ZmQX8rWQiVtAhT6fS8y7QA', 'qF7b5lV25A1tTOUL', '2002-08-18', 'Zrínyi Miklós utca 9.', 8900, 'Zalaegerszeg', 'Magyarország', 2021, 'DIAK');

-- --------------------------------------------------------
-- 3. OSZTÁLYOK
-- --------------------------------------------------------
INSERT INTO `osztalyok` (`Id`, `VegzesiIdo`, `TanarId`) VALUES
(1, 2020, 1),
(2, 2021, 2),
(3, 2022, 1);

-- --------------------------------------------------------
-- 4. OSZTÁLYTARTOZÁS
-- --------------------------------------------------------
INSERT INTO `osztalytartozas` (`DiakId`, `OsztalyId`) VALUES
(3, 2),
(4, 3),
(5, 1),
(6, 3),
(7, 2);

-- --------------------------------------------------------
-- 5. SZAKTANULÓK
-- --------------------------------------------------------
INSERT INTO `szaktanulok` (`DiakId`, `SzakId`) VALUES
(3, 1),
(4, 4),
(5, 2),
(6, 1),
(7, 3);

-- --------------------------------------------------------
-- 6. PRIVÁT ADATOK
-- --------------------------------------------------------
INSERT INTO `privatadatok` (`FelhasznaloId`, `Email`, `Telefonszam`, `Lakcim`, `Iranyitoszam`, `Varos`) VALUES
(1, 1, 1, 0, 0, 1),
(2, 1, 1, 0, 0, 1),
(3, 1, 0, 0, 1, 1),
(4, 0, 0, 0, 0, 1),
(5, 1, 1, 1, 1, 1),
(6, 1, 0, 0, 0, 1),
(7, 0, 1, 0, 0, 0);

-- --------------------------------------------------------
-- 7. CIKKEK
-- --------------------------------------------------------
INSERT INTO `cikkek` (`Id`, `Cim`, `Tartalom`, `KozzetetelDatum`, `FelhasznaloId`) VALUES
(1, 'Öregdiák Találkozó 2024', 'Szeretettel várunk minden egykori diákot az éves öregdiák találkozónkra a főépületben.', '2024-05-15', 1),
(2, 'Sikeres szakmai vizsgák', 'Gratulálunk minden végzős diákunknak a sikeresen teljesített záróvizsgákhoz!', '2024-06-25', 2),
(3, 'Tapasztalataim a szoftverfejlesztő szakon', 'Öregdiákként szeretném megosztani a gondolataimat az iskolában szerzett tudás hasznosulásáról a munkaerőpiacon.', '2024-08-10', 3),
(4, 'Pályaorientációs Nap', 'Középiskolásoknak szóló nyílt napunkon az alumni tagok is megoszthatják tapasztalataikat.', '2024-09-10', 1);
