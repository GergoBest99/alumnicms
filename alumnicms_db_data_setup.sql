-- --------------------------------------------------------
-- Gazdagép:                     127.0.0.1
-- Szerver verzió:               12.3.2-MariaDB - MariaDB Server
-- Szerver OS:                   Win64
-- HeidiSQL Verzió:              12.18.0.7304
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Tábla adatainak mentése alumnicms.cikkek: ~0 rows (hozzávetőleg)

-- Tábla adatainak mentése alumnicms.naplo: ~29 rows (hozzávetőleg)
INSERT INTO `naplo` (`Id`, `FelhasznaloId`, `Url`, `Sql`, `DatumIdo`) VALUES
	(1, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-10-13 10:01:05'),
	(2, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-10-13 10:17:28'),
	(3, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-10-19 08:08:19'),
	(4, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? WHERE Id = ?', '2026-10-19 09:04:47'),
	(5, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? WHERE Id = ?', '2026-10-19 09:04:54'),
	(6, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? WHERE Id = ?', '2026-10-19 09:05:00'),
	(7, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? WHERE Id = ?', '2026-10-19 09:05:04'),
	(8, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? WHERE Id = ?', '2026-10-19 09:05:13'),
	(9, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? WHERE Id = ?', '2026-10-19 09:05:19'),
	(10, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? , Jelszo = ? WHERE Id = ?', '2026-10-19 09:05:26'),
	(11, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? , Jelszo = ? WHERE Id = ?', '2026-10-19 09:05:34'),
	(12, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? , Jelszo = ? WHERE Id = ?', '2026-10-19 09:07:33'),
	(13, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? , Jelszo = ? WHERE Id = ?', '2026-10-19 09:08:03'),
	(14, '3', '/api/post/update-profile', 'UPDATE szemely SET Email = ?, Telefonszam = ?, Lakcim = ?, Iranyitoszam = ?, Varos = ?, Orszag = ? , Jelszo = ? WHERE Id = ?', '2026-10-19 09:08:20'),
	(15, '3', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:23:51'),
	(16, '3', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:24:21'),
	(17, '3', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:24:36'),
	(18, '3', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:24:48'),
	(19, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:27:45'),
	(20, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:27:57'),
	(21, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:28:39'),
	(22, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:29:40'),
	(23, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:29:59'),
	(24, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:30:08'),
	(25, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:30:22'),
	(26, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:30:35'),
	(27, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:30:52'),
	(28, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:31:17'),
	(29, 'Not Logged In', '/api/auth/register', 'INSERT INTO szemely ( Aktiv, Szerepkor, Vezeteknev, Keresztnev, Email, Telefonszam, Jelszo, SzuletesiIdo, Lakcim, Iranyitoszam, Varos, Orszag, VegzesEve, ProfilkepId, SzakId, OsztalyId ) VALUES ( 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL )', '2026-11-02 08:31:38');

-- Tábla adatainak mentése alumnicms.osztalyok: ~0 rows (hozzávetőleg)

-- Tábla adatainak mentése alumnicms.privatadatok: ~18 rows (hozzávetőleg)
INSERT INTO `privatadatok` (`FelhasznaloId`, `EmailPublikus`, `TelefonszamPublikus`, `LakcimPublikus`, `IranyitoszamPublikus`, `VarosPublikus`) VALUES
	(1, 0, 0, 0, 0, 0),
	(2, 1, 1, 0, 1, 1),
	(3, 0, 0, 1, 0, 0),
	(4, 0, 0, 0, 0, 0),
	(5, 1, 1, 0, 1, 1),
	(6, 1, 1, 1, 1, 1),
	(7, 0, 1, 0, 0, 1),
	(8, 1, 0, 1, 0, 0),
	(9, 0, 0, 1, 0, 0),
	(10, 0, 1, 1, 1, 1),
	(11, 1, 1, 0, 0, 1),
	(12, 1, 0, 0, 1, 0),
	(13, 0, 1, 1, 0, 1),
	(14, 1, 0, 1, 0, 0),
	(15, 0, 1, 0, 1, 0),
	(16, 1, 0, 1, 0, 1),
	(17, 0, 1, 0, 1, 1),
	(18, 1, 0, 0, 1, 0);

-- Tábla adatainak mentése alumnicms.szakok: ~20 rows (hozzávetőleg)
INSERT INTO `szakok` (`Id`, `Nev`) VALUES
	(1, 'Erőszak'),
	(2, 'Nigga'),
	(3, 'Desh'),
	(4, 'Azahriah'),
	(5, 'Testisértés'),
	(6, 'Rablás'),
	(7, 'Adócsalás'),
	(8, 'Sikkasztás'),
	(9, 'Pénzmosás'),
	(10, 'Pénzhamisítás'),
	(11, 'Mátyás'),
	(12, 'Inas'),
	(13, 'Tim Cooked'),
	(14, 'Évszak'),
	(15, 'Napszak'),
	(16, 'Műszak'),
	(17, 'Ez egy szar'),
	(18, 'Időszak'),
	(19, 'Kőkorszak'),
	(20, 'Büfészak');

-- Tábla adatainak mentése alumnicms.szemely: ~18 rows (hozzávetőleg)
INSERT INTO `szemely` (`Id`, `Aktiv`, `Szerepkor`, `Keresztnev`, `Vezeteknev`, `Email`, `Telefonszam`, `Jelszo`, `SzuletesiIdo`, `Lakcim`, `Iranyitoszam`, `Varos`, `Orszag`, `VegzesEve`, `ProfilkepId`, `SzakId`, `OsztalyId`) VALUES
	(1, 1, 'diak', 'a', 'a', 'a@b.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$iobZOKZNJp4l4kCuqWmufg$tYlpFq8dslLywHJRAYTwpKwilhy12UMNM8Ax3deEc5c', '2026-10-06', 'a', 1000, 'a', 'a', '2026', 0, 5, NULL),
	(2, 1, 'diak', 'a', 'a', 'a@bb.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$zNrNY/rxUPa/u4kiAEL+3A$v58iy21B4X/1meKpDhj61SIIAvDls8OAKF2W9C6KgKo', '2017-01-03', 'asd', 1000, 'a', 'a', '2026', 0, 2, NULL),
	(3, 1, 'diak', 'ödön', 'inas', 'inas@inas.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$YzivgI2UXxOKR+TkpNokUw$Lrmyh3TTbtOz62Gx57ZGzntFwQVooGpqLFXTQOJesvI', '2026-09-29', 'Esztergályos Mátyás utca 67', 6769, 'Zedváros', 'Zedország', '2000', 0, 13, NULL),
	(4, 0, 'diak', 'Patta', 'Nóra', 'inaska1@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$4YnoGMvTV95K/0hsT5ghoQ$VZwQvcUe0A55veHnhptG02eGxi2xbxWVSqEXUdkS8gE', '1681-01-02', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '2024', 0, 8, NULL),
	(5, 0, 'tanar', 'Simon', 'Pop', 'inaska2@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$Xeqvhs168RsxCJufAcmhVA$KjhnwTwDXH+ab6o+zsyX0jN+LBLOdiaTShjngY0aPy0', '1681-01-02', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', NULL, 0, NULL, NULL),
	(6, 1, 'diak', 'Ottó', 'Kaka', 'inaska3@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$ZstKz+0ei/IG5F4u+pC/vQ$Qw4wCYeYAkgbD7UNXSaLqv011WLT1ZYml/315ydhNAw', '1681-01-02', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '2024', 0, 13, NULL),
	(7, 1, 'diak', 'Kálmán', 'Ka', 'inaska4@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$lYhp/6OGxMJHslfN3ODqQA$gbL0ZPG7C/+F74iiJOWKd29VyEJdF4js/b3i1YQf0yw', '1681-01-02', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '2024', 0, 11, NULL),
	(8, 0, 'diak', 'Ödön', 'Tök', 'inaska5@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$jSy9k0c9+QNkJihbhYNuJg$dlJljRB4efUP3FGIT/OFfnCndAocGK4kekUuqJ3+axY', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '1945', 0, 10, NULL),
	(9, 1, 'diak', 'Kálmán', 'Beka', 'inaska6@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$UOHfq6oGumBEFmEvlTzWAQ$sZewChC/F626VDXV78ZD+tiwo5Eb58N1QibgHmAPlW4', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '1945', 0, 12, NULL),
	(10, 0, 'tanar', 'Imre', 'Füty', 'inaska7@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$leb3VNXmEwgm0h4/UIBcMQ$vXJj4+YaBxvClIYjGisZlEL5GYkISutiCrle87dC1l0', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', NULL, 0, NULL, NULL),
	(11, 1, 'diak', 'Zsolt', 'Mor', 'inaska8@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$knECC/0qXDhQpPiIremvZQ$gDXvj0t0oyW4+t74P084jbunbf/DcISyRS+lm4ZE8lY', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '1945', 0, 9, NULL),
	(12, 0, 'tanar', 'Béla', 'Vég', 'inaska9@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$i43Zm1SKfb3s50Vqrwttmg$Rmq2mMesosksIqfnpN66ecK9xp826/1klEz7P3wdbl4', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', NULL, 0, NULL, NULL),
	(13, 0, 'tanar', 'Kálmán', 'Nyúl', 'inaska10@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$qszCcLY4GnpaJYWHGS8QdQ$gKJrTZrt4v5TUUBM5dPJHTCPs+HddoA//dDeU3xbVaw', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', NULL, 0, NULL, NULL),
	(14, 1, 'tanar', 'Zsolt', 'Hab', 'inaska11@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$R4kdo74dVGRujzPReFAETQ$i6dRQQqs4cMf7hLpUiBC4HM3aD6aW/k4LV1njJ1Raw8', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', NULL, 0, NULL, NULL),
	(15, 0, 'tanar', 'Győző', 'Meg', 'inaska12@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$+GzeK7UMu5aJOBjMsPFYsQ$hVBC0Erub33GhpfX2nBDlop8Gkvfsc3l42UNg1hab3I', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', NULL, 0, NULL, NULL),
	(16, 1, 'diak', 'Pál', 'Ka', 'inaska13@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$N241ydMjTT2IKB2Wd77GeA$k7jjeKX1E+MPRtIATC8u2281ngq0S4DZuQl4BxgKNV0', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '1945', 0, 17, NULL),
	(17, 0, 'diak', 'Hitler', 'Adolf', 'inaska14@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$bLt1Vssz6E2YBdwbQrbISA$FskuX5syhAQeUFxsJOhZv0RrOW8MPd0WHveGfpWu8t0', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '1945', 0, 5, NULL),
	(18, 1, 'diak', 'Bálint', 'Masztur', 'inaska15@gmail.com', 36701234567, '$argon2id$v=19$m=65536,p=4,t=3$fXyLFK3YgiMtShtAJqJXQQ$gDn7o/ECEjd7zBIIEaqrfCwD1nS+05cp154vW0Ae5mE', '1526-08-29', 'Hunyadi utca 10', 8997, 'Zalaháshágy', 'Magyarország', '1945', 0, 9, NULL);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
