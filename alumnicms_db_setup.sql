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


-- Adatbázis struktúra mentése a alumnicms.
DROP DATABASE IF EXISTS `alumnicms`;
CREATE DATABASE IF NOT EXISTS `alumnicms` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_ai_ci */;
USE `alumnicms`;

-- Struktúra mentése tábla alumnicms. cikkek
CREATE TABLE IF NOT EXISTS `cikkek` (
  `Id` int(11) NOT NULL AUTO_INCREMENT,
  `Cim` varchar(128) DEFAULT NULL,
  `Tartalom` varchar(10000) DEFAULT NULL,
  `KozzetetelDatum` date DEFAULT NULL,
  `FelhasznaloId` int(11) DEFAULT NULL,
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Az adatok exportálása nem lett kiválasztva.

-- Struktúra mentése tábla alumnicms. naplo
CREATE TABLE IF NOT EXISTS `naplo` (
  `Id` int(11) NOT NULL AUTO_INCREMENT,
  `FelhasznaloId` varchar(50) DEFAULT NULL,
  `Url` varchar(1000) DEFAULT NULL,
  `Sql` varchar(1000) DEFAULT NULL,
  `DatumIdo` datetime DEFAULT NULL,
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Az adatok exportálása nem lett kiválasztva.

-- Struktúra mentése tábla alumnicms. osztalyok
CREATE TABLE IF NOT EXISTS `osztalyok` (
  `Id` int(11) NOT NULL AUTO_INCREMENT,
  `VegzesEve` year(4) DEFAULT NULL,
  `TanarId` int(11) DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `fk_osztalyok_szemely` (`TanarId`),
  CONSTRAINT `fk_osztalyok_szemely` FOREIGN KEY (`TanarId`) REFERENCES `szemely` (`Id`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Az adatok exportálása nem lett kiválasztva.

-- Struktúra mentése tábla alumnicms. privatadatok
CREATE TABLE IF NOT EXISTS `privatadatok` (
  `FelhasznaloId` int(11) NOT NULL,
  `EmailPublikus` tinyint(1) DEFAULT NULL,
  `TelefonszamPublikus` tinyint(1) DEFAULT NULL,
  `LakcimPublikus` tinyint(1) DEFAULT NULL,
  `IranyitoszamPublikus` tinyint(1) DEFAULT NULL,
  `VarosPublikus` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`FelhasznaloId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Az adatok exportálása nem lett kiválasztva.

-- Struktúra mentése tábla alumnicms. szakok
CREATE TABLE IF NOT EXISTS `szakok` (
  `Id` int(11) NOT NULL AUTO_INCREMENT,
  `Nev` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Az adatok exportálása nem lett kiválasztva.

-- Struktúra mentése tábla alumnicms. szemely
CREATE TABLE IF NOT EXISTS `szemely` (
  `Id` int(11) NOT NULL AUTO_INCREMENT,
  `Aktiv` tinyint(1) DEFAULT NULL,
  `Szerepkor` varchar(5) DEFAULT NULL,
  `Keresztnev` varchar(30) DEFAULT NULL,
  `Vezeteknev` varchar(30) DEFAULT NULL,
  `Email` varchar(50) DEFAULT NULL,
  `Telefonszam` bigint(20) DEFAULT NULL,
  `Jelszo` varchar(128) DEFAULT NULL,
  `JelszoSalt` varchar(16) DEFAULT NULL,
  `SzuletesiIdo` date DEFAULT NULL,
  `Lakcim` varchar(40) DEFAULT NULL,
  `Iranyitoszam` int(11) DEFAULT NULL,
  `Varos` varchar(30) DEFAULT NULL,
  `Orszag` varchar(30) DEFAULT NULL,
  `VegzesEve` year(4) DEFAULT NULL,
  `ProfilkepId` int(11) DEFAULT NULL,
  `SzakId` int(11) DEFAULT NULL,
  `OsztalyId` int(11) DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `SzakId` (`SzakId`),
  KEY `OsztalyId` (`OsztalyId`),
  CONSTRAINT `fk_szemely_osztalyok` FOREIGN KEY (`OsztalyId`) REFERENCES `osztalyok` (`Id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_szemely_szakok` FOREIGN KEY (`SzakId`) REFERENCES `szakok` (`Id`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

-- Az adatok exportálása nem lett kiválasztva.

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
