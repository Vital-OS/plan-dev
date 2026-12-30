# Firebase in Plan

## Projekt, Targets und Zuständigkeit

Das Firebase-Projekt ist `fitness-aos`. [`.firebaserc`](../.firebaserc) ordnet
die Hosting-Sites `vos-plan`, `vos-6pack` und `vos-skills` den Targets `plan`,
`sixpack` und `skills` zu. Die Root-Konfiguration
[`firebase.json`](../firebase.json) enthält Hosting-Routen und Build-Ausgaben.
Vor einem Hosting-Deploy müssen Ziel und Site in beiden Dateien zusammenpassen.

Plan besitzt die Hosting-Konfiguration für die Plan-App und orchestriert
integrierte Mini-App-Releases. `.github/workflows/deploy-sixpack.yml`
veröffentlicht 6Pack Hosting aus dem gepinnten `training/6pack` Submodul.
`.github/workflows/deploy-sixpack-calendar.yml` testet und deployt manuell den
`sixpack-calendar`-Functions-Code aus demselben Upstream.

Plan ist dabei nicht der Quellcode-Owner der 6Pack-Functions: deren
Implementierung steht in
[6pack-dev/docs/CLOUD-FUNCTIONS.md](https://github.com/Vital-OS/6pack-dev/blob/master/docs/CLOUD-FUNCTIONS.md).
Fitness-Functions gehören zum separaten
[fitness-functions](https://github.com/Vital-OS/fitness-functions) Repo.
Firestore- und Storage-Rules gehören zum VitalOS-Owner und werden nicht aus
Plan deployt.

## Dokumentationspflicht

Änderungen an Hosting-Targets, Redirects, Build-Ausgaben und Workflow-Orchestrierung
werden hier und in [`DEPLOY.md`](DEPLOY.md) dokumentiert. Änderungen am
Functions-Verhalten werden beim jeweiligen Quellcode-Owner dokumentiert.
