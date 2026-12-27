var Main = (() => {
"use strict";
const { __field, __as, __bm, __am, Sprite, StageAlign, StageScaleMode, Event, Mesh, View3D, __registerClass, __values, Html, MouseEvent3D, __interface, __implements, Vector3D, IOErrorEvent, URLLoader, URLRequest, __sort, __keys, __is, int, SharedObject, Bitmap, BitmapData, Loader, EnvironmentMap, Object3D, OrbitController, PlaneGeometry, SkyBox, __dkey, uint, MouseEvent, HtmlButton, HtmlObject, HtmlSprite, URLLoaderDataFormat, GLTFLoader, CarPaintMaterial, ChromeMaterial, ColorMaterial, GlassMaterial, CylinderGeometry, TextureMaterial, Material, Geometry, __toVector, __cast } = HtmlScript;
const __m = {};
// Main.hts
(() => {
/** The page's document class: it asks the composition for the pieces, loads and runs the frame loop. */
class Main extends Sprite {
    constructor() {
        super();
        __field(this, "frames", 0);
        __field(this, "ready", false);
        __field(this, "view", null);
        __field(this, "game", null);
        __field(this, "screen", null);
        __field(this, "catalog", void 0);
        __field(this, "accessoryList", null);
        __field(this, "set", void 0);
        __field(this, "assembly", void 0);
        __field(this, "files", void 0);
        __field(this, "names", void 0);
        __field(this, "report", void 0);
        __field(this, "swap", void 0);
        __field(this, "pending", 0);
        // the canvas fills its column and the 3D view follows its size
        this.stage.scaleMode = StageScaleMode.NO_SCALE;
        this.stage.align = StageAlign.TOP_LEFT;
        this.view = new View3D();
        this.addChild(this.view);
        this.set = __m["app/Composition"].showroomSet(this.view, this.stage);
        this.files = __m["app/Composition"].catalogFiles(__bm(this, "onError"));
        this.assembly = __m["app/Composition"].carAssembly();
        this.names = __m["app/Composition"].partNames();
        this.report = __m["app/Composition"].meshReport(this.assembly);
        this.swap = __m["app/Composition"].carSwap(this.assembly, __am(this.set, "lighting"));
        this.screen = new __m["ui/GameScreen"](this.view, this.set, this.assembly, this.names, __m["app/Composition"].pictureHandOver(), this.swap);
        this.loadAssets();
    }
    loadAssets() {
        ;
        var __self = this;
        (this.pending = ((this.pending + 1) | 0));
        this.files.accessories(function (entries) {
            __self.accessoryList = entries;
            __self.opening();
            __self.loaded();
        });
        this.loadOffer();
        (this.pending = ((this.pending + 1) | 0));
        this.names.load(__bm(this, "loaded"), __bm(this, "onError"));
    }
    /** The catalogue of the versions; the files of the car wait for the save to say which year it is. */
    loadOffer() {
        ;
        var __self = this;
        (this.pending = ((this.pending + 1) | 0));
        this.files.versions().then(function (found) {
            __self.catalog = found;
            __self.opening();
        });
    }
    /** What the tools may see of the game. */
    inspect() {
        ;
        var __self = this;
        return {
            ready: this.ready,
            environment: __am(this.set.lighting, "shown"),
            light: this.set.lighting.report(),
            nodes: function () {
                return __self.ready ? __self.report.meshes(__self.view.scene) : [];
            },
            frames: this.frames,
            car: function () {
                return { root: __am(__self.assembly.stage, "root"), accessories: __self.assembly.stage.fitted(), fit: __am(__self.assembly.rolling, "result"), rules: __am(__self.assembly, "rolling") };
            },
            config: JSON.parse(JSON.stringify(this.screen.state)),
            camera: this.set.camera(),
            stage: { width: this.stage.stageWidth, height: this.stage.stageHeight },
            lookFrom: function (pan, tilt, distance) {
                __self.set.lookFrom(pan, tilt, distance);
            },
            /* changes the live configuration and puts it on the car, without saving or touching the panel */
            apply: __bm(this.screen, "rehearse"),
            shadows: __am(this.set, "shadows"),
            backdrop: __am(this.set, "backdrop"),
            view: this.view,
            /* the known part under a point given as fractions of the stage */
            partAt: function (x, y) {
                var mesh = null;
                var mesh = __as(__self.view.pick(x * __self.stage.stageWidth, y * __self.stage.stageHeight), Mesh);
                return mesh ? __self.names.partOf(mesh) : null;
            }
        };
    }
    /**
     * Opens the game over what is saved, once the two catalogues are in; the showroom then says which
     * environment to fetch.
     */
    opening() {
        __m["ui/SafeStart"].run(__bm(this, "openWhenReady"), __bm(this, "say"));
    }
    openWhenReady() {
        ;
        var __self = this;
        if (this.game || !this.catalog || !this.accessoryList)
            return;
        this.game = new __m["app/Composition"](this.catalog, this.accessoryList, this.swap);
        var asked = /[?&]car=([\w-]+)/.exec(location.search);
        if (asked)
            this.game.openOn(asked[1]);
        this.game.standInUnavailableYear();
        this.screen.open(this.game);
        this.assembly.fetch(this.game.offer, this.game.sheet).then(function () { __self.loaded(); }, __bm(this, "yearFailed"));
        (this.pending = ((this.pending + 1) | 0));
        this.screen.enterPlace(__bm(this, "loaded"));
    }
    /** The saved year did not come: the standard one goes in its place (the screen says so). */
    yearFailed(e) {
        ;
        var __self = this;
        if (!this.game.standInStandardYear())
            this.onError(e);
        else
            this.assembly.fetch(this.game.offer, this.game.sheet).then(function () { __self.loaded(); }, __bm(this, "onError"));
    }
    /** The car can't be built without these files: say so instead of loading forever. */
    onError(e) {
        this.say(__m["ui/SafeStart"].FAILED);
        throw new Error(__am(e, "text"));
    }
    say(message) {
        document.getElementById("partName").textContent = message;
    }
    loaded() {
        __m["ui/SafeStart"].run(__bm(this, "startWhenLoaded"), __bm(this, "say"));
    }
    startWhenLoaded() {
        ;
        var __self = this;
        if ((this.pending = ((this.pending - 1) | 0)) > 0)
            return;
        this.assembly.build(__am(this.set.lighting, "map"), __am(this.set.lighting, "glassShine"));
        this.set.lighting.reflect = function (map, glassShine) {
            __self.assembly.reflect(map, glassShine);
        };
        this.addEventListener(Event.ENTER_FRAME, __bm(this, "onFrame"));
        this.ready = true;
        this.screen.connect(this.accessoryList);
        var wanted = /[?&]version=([\w-]+)/.exec(location.search);
        if (wanted)
            this.screen.changeYear(wanted[1]);
    }
    onFrame(e) {
        (this.frames = ((this.frames + 1) | 0));
        this.screen.frame();
    }
}
Main.prototype.frames = 0;
Main.prototype.ready = false;
Main.prototype.view = null;
Main.prototype.game = null;
Main.prototype.screen = null;
Main.prototype.accessoryList = null;
Main.prototype.pending = 0;
__m["Main"] = Main;
__registerClass("Main", Main);
})();
// app/Composition.hts
(() => {
/**
 * The one place that knows who implements what: it builds the repositories and the use cases, opens the
 * game over what is saved and hands the screen its commands.
 */
class Composition {
    static SLOTS = ((6) | 0);
    /**
     * `accessories` are the entries of the accessory catalogue, with id and requires; `swap` trades the model
     * on the stage, and without it the year cannot change.
     */
    constructor(catalog, accessories, swap = null) {
        __field(this, "cars", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        __field(this, "versions", null);
        __field(this, "changingVersion", null);
        __field(this, "changingCar", null);
        __field(this, "configuring", null);
        __field(this, "changingEnvironment", null);
        __field(this, "turning", null);
        __field(this, "viewing", null);
        __field(this, "rehearsing", null);
        __field(this, "standIn", null);
        var environments = null, events = null, garages = null, named = null, model = null, models = null, replace = null;
        this.versions = catalog;
        var environments = new __m["scene/published/EnvironmentOffer"](__m["scene/infrastructure/EnvironmentLoader"].offered(), new __m["shared/EnvironmentId"](__m["scene/infrastructure/EnvironmentLoader"].DEFAULT));
        var events = new __m["app/EventPublisher"]();
        var garages = new __m["garage/infrastructure/LocalGarageRepository"](Composition.SLOTS);
        this.cars = new __m["configuration/infrastructure/LocalPlayerCarRepository"](catalog);
        this.showrooms = new __m["scene/infrastructure/LocalShowroomRepository"](environments);
        var named = {};
        for (var model of __values(catalog.carIds))
            named[catalog.baseOf(model).value] = catalog.profileOf(model).label;
        var models = new __m["app/ModelNames"](catalog.profileOf(catalog.standardCar).label, named);
        this.saving = new __m["app/Saving"](this.cars, garages, this.showrooms, events);
        new __m["app/OpenGame"](this.cars, garages, this.showrooms, this.saving, catalog, new __m["configuration/domain/PlayerCarFactory"](), new __m["app/LabelProposal"](models), environments, __bm(new __m["configuration/infrastructure/SetupMigration"](catalog), "read"), Composition.SLOTS).execute();
        this.standIn = new __m["app/StandInYear"](catalog, this.cars, this.showrooms, this.saving);
        this.configuring = new __m["app/ConfigureCar"](this.cars, this.showrooms, this.saving, events, new __m["configuration/infrastructure/BrowserDice"]());
        this.changingEnvironment = new __m["app/ChangeEnvironment"](this.showrooms, this.saving);
        this.turning = new __m["app/ToggleTurntable"](this.showrooms, this.saving);
        this.viewing = new __m["app/ViewCar"](this.cars, this.showrooms, this.saving, accessories);
        this.rehearsing = new __m["app/RehearseCar"](this.cars, this.showrooms, this.configuring);
        if (swap != null) {
            var replace = new __m["app/ReplaceCar"](catalog, this.cars, new __m["configuration/domain/PlayerCarFactory"](), garages, this.showrooms, this.saving, new __m["assembly/domain/MountPlanner"](), swap, swap, events, models);
            this.changingVersion = new __m["app/ChangeVersion"](catalog, this.cars, this.showrooms, replace, swap);
            this.changingCar = new __m["app/ChangeCar"](catalog, this.cars, garages, this.showrooms, new __m["app/AddCar"](this.cars, new __m["configuration/domain/PlayerCarFactory"](), catalog, garages, this.showrooms, this.saving, new __m["app/LabelProposal"](models), events), new __m["app/DisplayCar"](garages, this.showrooms, this.saving, events), swap, swap, swap, this.standIn);
        }
    }
    /** The showroom in 3D; `view` and `stage` are the page's. */
    static showroomSet(view, stage) {
        return new __m["scene/infrastructure/ShowroomSet"](view, stage);
    }
    /** The environment of a new showroom. */
    static get standardEnvironment() {
        return __m["scene/infrastructure/EnvironmentLoader"].DEFAULT;
    }
    static catalogFiles(failed) {
        return new __m["catalog/infrastructure/CatalogFiles"](failed);
    }
    static carAssembly() {
        return new __m["assembly/infrastructure/CarAssembly"]();
    }
    static partNames() {
        return new __m["assembly/infrastructure/PartNames"]();
    }
    static meshReport(assembly) {
        return new __m["assembly/infrastructure/MeshReport"](assembly);
    }
    /** A picture of the 3D view; `backdrop` cuts the background out and puts it back. */
    static takePicture(view, backdrop, unmark) {
        var grey = null, pattern = null;
        // the backdrop is untyped here: a method taken from it would lose its object
        var grey = function (level) {
            backdrop.grey(level);
        };
        var pattern = function () {
            backdrop.pattern();
        };
        return new __m["app/TakePicture"](new __m["capture/infrastructure/ViewPictureSource"](view, backdrop.seeThrough ? grey : null, pattern, unmark));
    }
    static pictureHandOver() {
        return new __m["capture/infrastructure/PictureHandOver"]();
    }
    static carSwap(assembly, lighting) {
        return new __m["assembly/infrastructure/CarSwap"](assembly, lighting);
    }
    /** What the version of the car on display offers, and where its parts go. */
    get offer() { return this.versions.offerOf(this.displayedVersion); }
    get sheet() { return this.versions.mountSheetOf(this.displayedVersion); }
    get version() { return this.changingVersion; }
    /** The model of the car on display. */
    get carId() { return this.versions.carOf(this.displayedVersion).value; }
    get carName() { return this.versions.profileOf(this.versions.carOf(this.displayedVersion)).label; }
    changeCar(id) { return this.changingCar.execute(new __m["shared/CarModelId"](id)); }
    /** Before the first car is built: the address may ask for a model. */
    openOn(id) { this.changingCar.put(new __m["shared/CarModelId"](id)); }
    /** Where the camera aims and how near it stands, by the height of the car. */
    get framing() {
        var low = false;
        var low = !this.versions.carOf(this.displayedVersion).equals(this.versions.standardCar);
        return low ? { height: 0.52, closeness: 0.86 } : { height: 0.68, closeness: 1 };
    }
    /** The years of the car on display: {id, label, line, chosen, soon}, line by line, oldest first. */
    get years() {
        var found = null, shown = null, each = null;
        var found = [];
        var shown = this.displayedVersion;
        for (var each of __values(this.versions.yearsBeside(shown))) {
            found.push({ id: each.id.value, line: each.line.label, label: each.years.first + "–" + String(each.years.last).substr(2),
                chosen: each.id.equals(shown), soon: !each.available });
        }
        return found;
    }
    get displayedVersion() {
        return this.cars.load(this.showrooms.load().displayed).version;
    }
    /**
     * The files of the saved year did not come: the standard one goes on display (see StandInYear), and a
     * reload tries the saved year again. False: it already is the standard one.
     */
    standInStandardYear() {
        return this.standIn.execute(__m["app/SavingStatus"].YEAR_MISSING);
    }
    /** Before the first car is built: a saved year that is only announced gives way to the standard one. */
    standInUnavailableYear() {
        this.standIn.ifUnavailable();
    }
    get configure() { return this.configuring; }
    get environment() { return this.changingEnvironment; }
    get turntable() { return this.turning; }
    get view() { return this.viewing; }
    /** Puts several items on the screen without committing: what the tools use (RehearseCar). */
    rehearse(changes) {
        this.rehearsing.execute(changes);
    }
}
Composition.prototype.cars = null;
Composition.prototype.showrooms = null;
Composition.prototype.saving = null;
Composition.prototype.versions = null;
Composition.prototype.changingVersion = null;
Composition.prototype.changingCar = null;
Composition.prototype.configuring = null;
Composition.prototype.changingEnvironment = null;
Composition.prototype.turning = null;
Composition.prototype.viewing = null;
Composition.prototype.rehearsing = null;
Composition.prototype.standIn = null;
__m["app/Composition"] = Composition;
__registerClass("app.Composition", Composition);
})();
// ui/GameScreen.hts
(() => {
/**
 * Keeps the panel and the 3D stage showing what the game says: after each command, on a click on the car
 * and on each frame. The stage, the lighting and the assembly come from the composition.
 */
class GameScreen {
    constructor(view, set, assembly, names, pictures, swap = null) {
        __field(this, "set", null);
        __field(this, "assembly", null);
        __field(this, "names", null);
        __field(this, "pictures", null);
        __field(this, "view", null);
        __field(this, "label", null);
        __field(this, "downloads", null);
        __field(this, "game", null);
        __field(this, "panel", null);
        __field(this, "seen", null);
        __field(this, "live", false);
        __field(this, "swap", void 0);
        this.swap = swap;
        this.view = view;
        this.set = set;
        this.assembly = assembly;
        this.names = names;
        this.pictures = pictures;
        this.seen = { showroom: false, environment: __m["app/Composition"].standardEnvironment };
        this.label = new __m["ui/PartLabel"](assembly);
        this.downloads = new __m["ui/AccessoryDownloads"](assembly, names, this.label, __bm(this, "refresh"));
    }
    get state() {
        return this.seen;
    }
    /** The game is open over what is saved. */
    open(game) {
        this.game = game;
        this.seen = game.view.execute();
    }
    /** Fetches and shows the saved environment before the car is there; `done()` when it is on screen. */
    enterPlace(done) {
        ;
        var __self = this;
        this.set.lighting.first(__am(this.seen, "environment"), function (found, map) {
            if (found != __am(__self.seen, "environment"))
                __self.choose(found);
            __self.set.lighting.show(found, map);
            done();
        });
    }
    /**
     * The car is built: the panel gets the game and what only this screen can do, and the car is clicked.
     * `catalogue` are the entries of the accessory catalogue.
     */
    connect(catalogue) {
        var found = null;
        ;
        var __self = this;
        this.set.stand(this.assembly.stage.root);
        this.set.aim(__am(this.game.framing, "height"), __am(this.game.framing, "closeness"));
        this.assembly.stage.root.addEventListener(MouseEvent3D.CLICK, __bm(this, "onPart"));
        if (this.swap)
            this.swap.swapped = __bm(this, "traded");
        this.live = true;
        var found = Html.all("#panel");
        this.panel = __as(found[0], __m["ui/Panel"]);
        this.label.writeOn(this.panel);
        this.downloads.connect(this.game, catalogue, this.panel);
        this.panel.connect(this.game, catalogue, { changed: __bm(this, "refresh"), restored: __bm(this, "restored"), capture: __bm(this, "capture"),
            accessory: __bm(this, "toggleAccessory"), year: __bm(this, "changeYear"), car: __bm(this, "changeCar"), standardEnvironment: __m["app/Composition"].standardEnvironment,
            ready: function () { return __self.live; } });
        this.refresh();
    }
    /** Trades the car for the one of another year; the one on screen stays until the new one is whole. */
    changeYear(id) {
        ;
        var __self = this;
        if (!this.live)
            return;
        if (this.panel)
            this.panel.loadingYear(id);
        this.game.version.execute(new __m["shared/VersionId"](id)).then(function (result) {
            if (__self.panel)
                __self.panel.loadingYear("");
            __self.refresh();
            if (result == "failed")
                __self.label.say("Couldn't load that year. Try again.");
        });
    }
    /** Puts another model on display; the one on screen stays until the new one is whole. */
    changeCar(id) {
        ;
        var __self = this;
        if (!this.live || id == this.game.carId)
            return;
        if (this.panel)
            this.panel.loadingCar(id);
        this.game.changeCar(id).then(function (result) {
            if (__self.panel)
                __self.panel.loadingCar("");
            if (result == "changed") {
                // the address no longer asks for a model: the save says which one is on display
                window["history"].replaceState(null, "", location.pathname);
                __self.set.aim(__am(__self.game.framing, "height"), __am(__self.game.framing, "closeness"));
            }
            __self.refresh();
            if (result == "failed")
                __self.label.say("Couldn't load that car. Try again.");
        });
    }
    /** The new car takes the node of the old one on the platform. */
    traded(old, choices) {
        old.removeEventListener(MouseEvent3D.CLICK, __bm(this, "onPart"));
        old.parent.removeChild(old);
        this.set.stand(this.assembly.stage.root);
        this.assembly.stage.root.addEventListener(MouseEvent3D.CLICK, __bm(this, "onPart"));
        this.downloads.traded(__am(choices, "accessories"));
    }
    /** Puts a configuration on the car without saving or touching the panel: what the tools use. */
    rehearse(changes) {
        this.game.rehearse(changes);
        this.seen = this.game.view.execute();
        this.showCar();
    }
    frame() {
        this.assembly.stage.animate(__am(this.seen, "open"));
        this.set.turn(__am(this.seen, "showroom"));
        this.label.tick();
    }
    /** Puts what the car and the showroom say on the scene and on the panel. */
    refresh() {
        if (!this.live)
            return;
        this.seen = this.game.view.execute();
        this.followPlace();
        this.downloads.fetch(__am(this.seen, "accessories"));
        // showing the car drops the part highlight, so its label goes with it
        if (this.label.showing)
            this.label.say("");
        this.showCar();
        if (this.panel)
            this.panel.sync(this.assembly.fit);
    }
    showCar() {
        this.assembly.show(this.game.view.choices());
    }
    choose(id) {
        this.game.environment.execute(new __m["shared/EnvironmentId"](id));
        this.seen = this.game.view.execute();
    }
    /** Fetches the configured environment; the current one stays on screen meanwhile. */
    followPlace() {
        ;
        var __self = this;
        this.set.lighting.follow(__am(this.seen, "environment"), function (id) {
            if (__self.panel)
                __self.panel.busy(id);
        }, function (shown) {
            __self.choose(shown);
            __self.refresh();
            __self.label.say("Couldn't load that environment. Try again.");
        });
    }
    toggleAccessory(id) {
        if (this.live)
            this.downloads.toggle(id);
    }
    toggleOpening(name) {
        this.game.view.expectOpening(name);
        this.game.configure.toggleOpening(new __m["shared/PartId"](name));
        this.refresh();
    }
    onPart(e) {
        var mesh = null, opening = null, part = null;
        var mesh = __as(e.target, Mesh);
        this.assembly.stage.clearHighlight();
        var opening = this.assembly.stage.openingOf(mesh);
        var part = this.names.partOf(mesh);
        if (opening)
            this.toggleOpening(opening);
        if (!part)
            return;
        this.assembly.stage.highlight(new __m["shared/PartId"](part));
        this.label.say(this.names.nameOf(part));
    }
    restored() {
        this.set.rest();
        if (this.panel)
            this.panel.showPart("");
        this.refresh();
    }
    capture() {
        var seeThrough = false;
        ;
        var __self = this;
        if (!this.live)
            return;
        // without a background the picture is cut out, with a transparent PNG
        var seeThrough = this.set.lighting.seeThrough;
        var picture = __m["app/Composition"].takePicture(this.view, this.set.lighting, function () {
            __self.assembly.stage.clearHighlight();
            __self.label.say("");
        }).execute(this.pictures.fileName(this.game.carId));
        this.pictures.give(picture, seeThrough, __bm(this.label, "say"));
    }
}
GameScreen.prototype.set = null;
GameScreen.prototype.assembly = null;
GameScreen.prototype.names = null;
GameScreen.prototype.pictures = null;
GameScreen.prototype.view = null;
GameScreen.prototype.label = null;
GameScreen.prototype.downloads = null;
GameScreen.prototype.game = null;
GameScreen.prototype.panel = null;
GameScreen.prototype.seen = null;
GameScreen.prototype.live = false;
__m["ui/GameScreen"] = GameScreen;
__registerClass("ui.GameScreen", GameScreen);
})();
// ui/SafeStart.hts
(() => {
/** A step of the start of the game that may throw, inside a promise or a callback. */
class SafeStart {
    static FAILED = "Couldn't load the car. Reload the page to try again.";
    /** Runs the step; if it throws, `say(FAILED)` first, so the page does not stay loading for ever. */
    static run(open, say) {
        try {
            open();
        }
        catch (error) {
            say(SafeStart.FAILED);
            throw error;
        }
    }
}
__m["ui/SafeStart"] = SafeStart;
__registerClass("ui.SafeStart", SafeStart);
})();
// assembly/domain/MountPlanner.hts
(() => {
/** Which part goes where: the rule is neither the sheet's nor the choices'. */
class MountPlanner {
    static AXES = ["x", "y", "z"];
    plan(sheet, choices) {
        var bumper = null, parts = null, extra = null, wheels = null;
        var bumper = choices.bumper;
        var parts = [
            this.resolved(sheet, choices.wheels, __m["assembly/domain/MountedPart"].WHEELS, bumper),
            this.resolved(sheet, bumper, __m["assembly/domain/MountedPart"].BUMPER, bumper)
        ];
        for (var extra of __values(choices.accessories)) {
            parts.push(this.resolved(sheet, extra, __m["assembly/domain/MountedPart"].ACCESSORY, bumper));
        }
        var wheels = new __m["catalog/published/WheelSettings"](choices.rimSize, choices.profile, choices.tyreWidth, choices.offset, choices.camber);
        return new __m["assembly/domain/AssembledCar"](parts, this.turning(sheet), wheels, choices.height, choices.whitewall);
    }
    /** The doors and lids of the version, each one with all it takes to turn it. */
    turning(sheet) {
        var nodes = null, door = null;
        var nodes = sheet.nodes;
        for (var door of __values(sheet.openings)) {
            if (nodes.indexOf(door.node) >= 0 && MountPlanner.AXES.indexOf(door.axis) >= 0 && door.degrees != 0)
                continue;
            throw new __m["shared/DomainError"]("M4", sheet.version.value + ": the opening " + door.node
                + " does not say its node, axis and angle");
        }
        return sheet.openings;
    }
    /**
     * The car already refused what the version does not offer. What is left is the file (the sheet knows the
     * mould) and the attachment, which may depend on the bumper the part stands on.
     */
    resolved(sheet, id, kind, bumper) {
        return new __m["assembly/domain/MountedPart"](id, kind, sheet.fileOf(id), sheet.pointsOf(id, bumper));
    }
}
__m["assembly/domain/MountPlanner"] = MountPlanner;
__registerClass("assembly.domain.MountPlanner", MountPlanner);
})();
// assembly/published/ICarOnStage.hts
(() => {
var ICarOnStage = __interface("ICarOnStage", []);
__m["assembly/published/ICarOnStage"] = ICarOnStage;
__registerClass("assembly.published.ICarOnStage", ICarOnStage);
})();
// assembly/infrastructure/CarAssembly.hts
(() => {
/** Puts the car of a version together in the scene: brings the files of its parts and mounts them. */
class CarAssembly {
    constructor() {
        __field(this, "files", new __m["assembly/infrastructure/GltfPartFiles"]());
        __field(this, "planner", new __m["assembly/domain/MountPlanner"]());
        __field(this, "sheet", null);
        __field(this, "offer", null);
        __field(this, "materials", null);
        __field(this, "wheels", null);
        __field(this, "car", null);
    }
    /** The car on the stage; null until `build`. */
    get stage() {
        return this.car;
    }
    /** What the rules did with the asked wheels, and the rules themselves. */
    get rolling() {
        return this.wheels;
    }
    /** Every wheel and bumper of the version are brought at the start, with the model. */
    get fit() {
        return this.rolling.result;
    }
    fetch(offer, sheet) {
        var wanted = null, id = null;
        this.offer = offer;
        this.sheet = sheet;
        var wanted = [sheet.model];
        for (var id of __values(this.offered())) {
            if (sheet.fileOf(id) != null)
                wanted.push(sheet.fileOf(id));
        }
        return this.files.bring(wanted);
    }
    /** Once everything fetched has arrived: the model, dressed to reflect `map`, with its parts hung on it. */
    build(map, glassShine) {
        var originals = null, id = null, built = null, extra = null;
        this.materials = new __m["assembly/infrastructure/CarMaterials"](map);
        var originals = [];
        for (var id of __values(this.offered())) {
            if (this.sheet.fileOf(id) == null)
                originals.push(this.partFor(id));
        }
        var built = this.offer.wheelSettings;
        this.wheels = new __m["assembly/infrastructure/RollingWheels"](new __m["catalog/published/WheelSize"](built.rimSize, built.profile, built.tyreWidth), this.offer.wheelLimits);
        this.car = new __m["assembly/infrastructure/SceneCarStage"](this.files.model(this.sheet.model), this.materials, this.wheels, this.sheet.openings, originals);
        for (var extra of __values(this.offered())) {
            if (this.sheet.fileOf(extra) != null)
                this.car.mount(this.partFor(extra), this.files.model(this.sheet.fileOf(extra)));
        }
        this.materials.glassShine = glassShine;
    }
    /** More files of the version that is being put together. */
    bringFiles(wanted) {
        return this.files.bring(wanted);
    }
    /** Takes over the car another assembly built: who holds this one sees the new car. */
    adopt(other) {
        this.files = other.files;
        this.planner = other.planner;
        this.sheet = other.sheet;
        this.offer = other.offer;
        this.materials = other.materials;
        this.wheels = other.wheels;
        this.car = other.car;
    }
    reflect(map, glassShine) {
        this.materials.reflect(map);
        this.materials.glassShine = glassShine;
    }
    /** The paint, glass, lamp and so on that a material of the car is. */
    roleOf(material) {
        return this.materials.roleOf(material);
    }
    /** Downloads the file of an accessory, mounted by `mount` once it is here. */
    bring(id) {
        return this.files.bring([this.sheet.fileOf(id)]);
    }
    /** `bumper` is the one on the car: where an accessory goes may depend on it. */
    mount(id, bumper) {
        var file = null;
        var file = this.sheet.fileOf(id);
        this.car.mount(new __m["assembly/domain/MountedPart"](id, __m["assembly/domain/MountedPart"].ACCESSORY, file, this.sheet.pointsOf(id, bumper)), this.files.model(file));
    }
    /** The car the choices describe, with what has arrived, on the stage. */
    show(choices) {
        var assembled = null, file = null;
        var assembled = this.planner.plan(this.sheet, choices);
        for (var file of __values(assembled.missingFiles)) {
            if (this.files.model(file))
                assembled.markLoaded(file);
        }
        this.car.show(assembled, choices);
    }
    offered() {
        var found = null, wheels = null, bumper = null;
        var found = [];
        for (var wheels of __values(this.offer.wheels))
            found.push(wheels);
        for (var bumper of __values(this.offer.bumpers))
            found.push(bumper);
        return found;
    }
    /** A wheel or a bumper of the version, as it is fixed while that bumper is on. */
    partFor(id) {
        var wheels = false;
        var wheels = this.offered().indexOf(id) < this.offer.wheels.length;
        return new __m["assembly/domain/MountedPart"](id, wheels ? __m["assembly/domain/MountedPart"].WHEELS : __m["assembly/domain/MountedPart"].BUMPER, this.sheet.fileOf(id), this.sheet.pointsOf(id, id));
    }
}
CarAssembly.prototype.sheet = null;
CarAssembly.prototype.offer = null;
CarAssembly.prototype.materials = null;
CarAssembly.prototype.wheels = null;
CarAssembly.prototype.car = null;
__implements(CarAssembly, [__m["assembly/published/ICarOnStage"]]);
__m["assembly/infrastructure/CarAssembly"] = CarAssembly;
__registerClass("assembly.infrastructure.CarAssembly", CarAssembly);
})();
// assembly/domain/ICarModels.hts
(() => {
var ICarModels = __interface("ICarModels", []);
__m["assembly/domain/ICarModels"] = ICarModels;
__registerClass("assembly.domain.ICarModels", ICarModels);
})();
// assembly/domain/IPartFiles.hts
(() => {
var IPartFiles = __interface("IPartFiles", []);
__m["assembly/domain/IPartFiles"] = IPartFiles;
__registerClass("assembly.domain.IPartFiles", IPartFiles);
})();
// assembly/domain/ICarStage.hts
(() => {
var ICarStage = __interface("ICarStage", []);
__m["assembly/domain/ICarStage"] = ICarStage;
__registerClass("assembly.domain.ICarStage", ICarStage);
})();
// assembly/infrastructure/CarSwap.hts
(() => {
/**
 * Trades the model on the stage for the one of another year. The new one is put together apart, from files of
 * its own, and takes the place of the old only when it is shown: a file that fails leaves the old one whole.
 */
class CarSwap {
    constructor(live, lighting) {
        __field(this, "live", null);
        __field(this, "lighting", void 0);
        __field(this, "incoming", null);
        __field(this, "swapped", null);
        this.live = live;
        this.lighting = lighting;
    }
    prepare(offer, sheet) {
        this.incoming = new __m["assembly/infrastructure/CarAssembly"]();
        return this.incoming.fetch(offer, sheet);
    }
    bring(files) {
        return this.incoming.bringFiles(files);
    }
    show(car, choices) {
        var extra = null;
        this.incoming.build(__am(this.lighting, "map"), __am(this.lighting, "glassShine"));
        for (var extra of __values(choices.accessories))
            this.incoming.mount(extra, choices.bumper);
        this.incoming.show(choices);
        var old = this.live.stage.root;
        this.live.adopt(this.incoming);
        if (this.swapped != null)
            this.swapped(old, choices);
    }
    highlight(part) {
        this.live.stage.highlight(part);
    }
    clearHighlight() {
        this.live.stage.clearHighlight();
    }
}
CarSwap.prototype.live = null;
CarSwap.prototype.incoming = null;
CarSwap.prototype.swapped = null;
__implements(CarSwap, [__m["assembly/domain/ICarModels"], __m["assembly/domain/IPartFiles"], __m["assembly/domain/ICarStage"]]);
__m["assembly/infrastructure/CarSwap"] = CarSwap;
__registerClass("assembly.infrastructure.CarSwap", CarSwap);
})();
// assembly/infrastructure/MeshReport.hts
(() => {
/** What is drawn, mesh by mesh: what the tools compare with the baseline. */
class MeshReport {
    constructor(assembly) {
        __field(this, "assembly", null);
        this.assembly = assembly;
    }
    /** Every mesh on screen under `root`: its named ancestors, world box and material. */
    meshes(root) {
        var out = null;
        var out = [];
        this.list(root, "", out);
        return out;
    }
    list(node, path, out) {
        var mesh = null, material = null, i = 0;
        if (!node.visible)
            return;
        if (node.name)
            path += "/" + node.name;
        var mesh = __as(node, Mesh);
        if (mesh) {
            var material = mesh.material;
            out.push({ path: path, box: this.worldBox(mesh), role: this.assembly.roleOf(mesh.material), color: __am(material, "color"),
                alpha: __am(material, "alpha"), emissive: __am(material, "emissive"), metallic: __am(material, "metallic") });
        }
        for (var i = ((0) | 0); i < node.numChildren; (i = ((i + 1) | 0)))
            this.list(node.getChildAt(i), path, out);
    }
    /** min x, y, z and max x, y, z of the vertices, in world space. */
    worldBox(mesh) {
        var at = null, box = null, i = 0, v = null, point = null, k = 0;
        var at = mesh.geometry.positions;
        var box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
        for (var i = ((0) | 0); i < at.length; (i = ((i + (3)) | 0))) {
            var v = mesh.sceneTransform.transformVector(new Vector3D(at[i], at[i + 1], at[i + 2]));
            var point = [v.x, v.y, v.z];
            for (var k = ((0) | 0); k < 3; (k = ((k + 1) | 0))) {
                box[k] = Math.min(box[k], point[k]);
                box[k + 3] = Math.max(box[k + 3], point[k]);
            }
        }
        return box;
    }
}
MeshReport.prototype.assembly = null;
__m["assembly/infrastructure/MeshReport"] = MeshReport;
__registerClass("assembly.infrastructure.MeshReport", MeshReport);
})();
// assembly/published/IPartNames.hts
(() => {
var IPartNames = __interface("IPartNames", []);
__m["assembly/published/IPartNames"] = IPartNames;
__registerClass("assembly.published.IPartNames", IPartNames);
})();
// assembly/infrastructure/PartNames.hts
(() => {
/** What each part of the car is called; a node of the model takes the name of the part it is in. */
class PartNames {
    constructor() {
        __field(this, "names", null);
    }
    /** `done()` once the names are in; `failed(error)` when they do not come. */
    load(done, failed) {
        var loader = null;
        ;
        var __self = this;
        var loader = new URLLoader();
        loader.addEventListener(Event.COMPLETE, function (e) {
            __self.names = JSON.parse(String(loader.data));
            done();
        });
        loader.addEventListener(IOErrorEvent.IO_ERROR, failed);
        loader.load(new URLRequest("assets/parts/names.json"));
    }
    /** A part that was not in the file, such as an accessory that has just arrived. */
    add(id, name) {
        this.names[id] = name;
    }
    nameOf(id) {
        return this.names[id];
    }
    /** Id of the closest known part that contains this node. */
    partOf(node) {
        while (node && !this.names[node.name])
            node = node.parent;
        return node ? node.name : null;
    }
}
PartNames.prototype.names = null;
__implements(PartNames, [__m["assembly/published/IPartNames"]]);
__m["assembly/infrastructure/PartNames"] = PartNames;
__registerClass("assembly.infrastructure.PartNames", PartNames);
})();
// catalog/published/IVersionOffers.hts
(() => {
var IVersionOffers = __interface("IVersionOffers", []);
__m["catalog/published/IVersionOffers"] = IVersionOffers;
__registerClass("catalog.published.IVersionOffers", IVersionOffers);
})();
// catalog/published/ICarProfiles.hts
(() => {
var ICarProfiles = __interface("ICarProfiles", []);
__m["catalog/published/ICarProfiles"] = ICarProfiles;
__registerClass("catalog.published.ICarProfiles", ICarProfiles);
})();
// catalog/domain/CarCatalog.hts
(() => {
/** The aggregate of the catalogue: every version and common part, checked together. */
class CarCatalog {
    constructor(versions, commonParts, cars = null) {
        __field(this, "releases", null);
        __field(this, "publication", null);
        __field(this, "models", null);
        var seen = null, rules = null, lineage = null, version = null, part = null;
        var seen = {};
        var rules = new __m["catalog/domain/VersionRules"](commonParts);
        var lineage = new __m["catalog/domain/Lineage"](versions);
        for (var version of __values(versions)) {
            CarCatalog.claim(seen, version.id.value);
            lineage.demandBaseOf(version);
            rules.demand(version);
        }
        for (var part of __values(commonParts))
            CarCatalog.claim(seen, part.id.value);
        new __m["catalog/domain/PartRules"](commonParts).demand();
        this.releases = versions.slice(); // the caller keeps its own list
        this.demandCars(seen, cars);
        this.models = cars != null ? cars.slice() : [];
        this.publication = new __m["catalog/domain/Publication"](commonParts);
        Object.freeze(this);
    }
    /** The versions of one production line, oldest first. */
    versionsOf(line) {
        var found = null, version = null;
        var found = [];
        for (var version of __values(this.releases)) {
            if (version.line.equals(line))
                found.push(version);
        }
        return __sort(found, function (a, b) {
            return a.years.first - b.years.first;
        });
    }
    /** Every version of the same car as this one: line by line, the line of the base first, oldest first. */
    yearsBeside(id) {
        var shown = null, first = null, found = null;
        var shown = this.versionOf(id);
        var first = shown.car == null ? shown.line : this.versionOf(this.baseOf(shown.car)).line;
        var found = this.releases.filter(function (each, ...rest) {
            return shown.car == null || each.car.equals(shown.car);
        });
        return __sort(found, function (a, b) {
            var lines = NaN;
            var lines = (a.line.equals(first) ? 0 : 1) - (b.line.equals(first) ? 0 : 1);
            return lines != 0 ? lines : a.years.first - b.years.first;
        });
    }
    /** The first of the list: the car a new player gets. */
    get standardCar() {
        return this.models[0].id;
    }
    get carIds() {
        var found = null, model = null;
        var found = [];
        for (var model of __values(this.models))
            found.push(model.id);
        return found;
    }
    /** The car this version is of. */
    carOf(id) {
        return this.versionOf(id).car;
    }
    profileOf(id) {
        return this.modelOf(id).profile;
    }
    modelOf(id) {
        var model = null;
        for (var model of __values(this.models)) {
            if (model.id.equals(id))
                return model;
        }
        throw new __m["shared/DomainError"]("carro-desconhecido", "there is no car " + id.value);
    }
    baseOf(car) {
        return this.modelOf(car).base;
    }
    has(id) {
        return this.find(id) != null;
    }
    /** Whether the version may be chosen; false while it is only announced. */
    isAvailable(id) {
        return this.versionOf(id).available;
    }
    offerOf(id) {
        return this.publication.offerOf(this.versionOf(id));
    }
    mountSheetOf(id) {
        return this.publication.mountSheetOf(this.versionOf(id));
    }
    find(id) {
        var version = null;
        for (var version of __values(this.releases)) {
            if (version.id.equals(id))
                return version;
        }
        return null;
    }
    versionOf(id) {
        var version = null;
        var version = this.find(id);
        if (version == null)
            throw new __m["shared/DomainError"]("versao-desconhecida", "there is no version " + id.value);
        return version;
    }
    /** Every version is of one of the cars, and every car has a base version of its own, ready to choose (I10). */
    demandCars(seen, cars) {
        var known = null, car = null, version = null, model = null, base = null;
        if (cars == null)
            return;
        var known = {};
        for (var car of __values(cars)) {
            CarCatalog.claim(seen, car.id.value);
            known["#" + car.id.value] = true;
        }
        for (var version of __values(this.releases)) {
            if (version.car != null && "#" + version.car.value in known)
                continue;
            throw new __m["shared/DomainError"]("I10", version.id.value + ", car: it is of no car of the catalogue");
        }
        for (var model of __values(cars)) {
            var base = this.find(model.base);
            if (base != null && base.parent == null && base.car.equals(model.id) && base.available)
                continue;
            throw new __m["shared/DomainError"]("I10", model.id.value + ", base: " + model.base.value + " is not a base version of it");
        }
    }
    static claim(seen, id) {
        if (seen["#" + id])
            throw new __m["shared/DomainError"]("I1", "the id " + id + " appears twice in the catalogue");
        seen["#" + id] = true;
    }
}
CarCatalog.prototype.releases = null;
CarCatalog.prototype.publication = null;
CarCatalog.prototype.models = null;
__implements(CarCatalog, [__m["catalog/published/IVersionOffers"], __m["catalog/published/ICarProfiles"]]);
__m["catalog/domain/CarCatalog"] = CarCatalog;
__registerClass("catalog.domain.CarCatalog", CarCatalog);
})();
// catalog/domain/CarVersion.hts
(() => {
/** A version of the car: an entity, the same one for as long as its id is. */
class CarVersion {
    constructor(resolved, parent = null) {
        __field(this, "data", null);
        __field(this, "from", null);
        this.data = resolved;
        this.from = parent;
        Object.freeze(this);
    }
    get id() {
        return this.data.id;
    }
    /** The version this one was derived from; null for a base. */
    get parent() {
        return this.from;
    }
    /** The model of car it is a version of. */
    get car() {
        return this.data.car;
    }
    get available() {
        return this.data.available;
    }
    get line() {
        return this.data.line;
    }
    get years() {
        return this.data.years;
    }
    get palette() {
        return this.data.palette;
    }
    get nodes() {
        return this.data.nodes;
    }
    get openings() {
        return this.data.openings;
    }
    get parts() {
        return this.data.parts;
    }
    get offers() {
        return this.data.offers != null ? this.data.offers : [];
    }
    get mountings() {
        return this.data.mountings;
    }
    get factory() {
        return this.data.factory;
    }
    get limits() {
        return this.data.limits;
    }
    get label() {
        return this.data.label;
    }
    get model() {
        return this.data.model;
    }
    get partNames() {
        return this.data.partNames;
    }
    get partFiles() {
        return this.data.partFiles;
    }
    sameAs(other) {
        return other != null && this.data.id.equals(other.id);
    }
}
CarVersion.prototype.data = null;
CarVersion.prototype.from = null;
__m["catalog/domain/CarVersion"] = CarVersion;
__registerClass("catalog.domain.CarVersion", CarVersion);
})();
// catalog/published/MountSheet.hts
(() => {
/** What to mount on a version and where. */
class MountSheet {
    /**
     * `replacements` maps a node to its file, `files` a part id to its file and `fixings` "part bumper"
     * (or "part any") to a Vector of AttachmentPoint. The maps are copied.
     */
    constructor(version, model, nodes, openings, replacements, files, fixings) {
        __field(this, "mounted", null);
        __field(this, "shell", null);
        __field(this, "tree", null);
        __field(this, "doors", null);
        __field(this, "swapped", null);
        __field(this, "sources", null);
        __field(this, "points", null);
        this.mounted = version;
        this.shell = model;
        this.tree = nodes.slice();
        this.doors = openings.slice();
        this.swapped = this.copy(replacements);
        this.sources = this.copy(files);
        this.points = this.copy(fixings);
        Object.freeze(this);
    }
    get version() {
        return this.mounted;
    }
    get model() {
        return this.shell;
    }
    get nodes() {
        return this.tree.slice();
    }
    get openings() {
        return this.doors.slice();
    }
    /** The file that fills this node instead of the one in the model; null when the model's stays. */
    replacementOf(node) {
        return ("#" + node) in this.swapped ? this.swapped["#" + node] : null;
    }
    /** The file of a common part; null for the original ones, which are in the model. */
    fileOf(part) {
        return ("#" + part.value) in this.sources ? this.sources["#" + part.value] : null;
    }
    /** Where the part is fixed while this bumper is on. */
    pointsOf(part, bumper) {
        var own = null, found = null;
        var own = "#" + part.value + " " + bumper.value;
        var found = this.points[own in this.points ? own : "#" + part.value + " any"];
        return found != null ? found.slice() : [];
    }
    copy(map) {
        var out = null, key = null;
        var out = {};
        for (var key of __keys(map))
            out["#" + key] = map[key];
        return out;
    }
}
MountSheet.prototype.mounted = null;
MountSheet.prototype.shell = null;
MountSheet.prototype.tree = null;
MountSheet.prototype.doors = null;
MountSheet.prototype.swapped = null;
MountSheet.prototype.sources = null;
MountSheet.prototype.points = null;
__m["catalog/published/MountSheet"] = MountSheet;
__registerClass("catalog.published.MountSheet", MountSheet);
})();
// catalog/infrastructure/CatalogFiles.hts
(() => {
/** Reads over the network the two catalogues the game opens with: the versions and the accessories. */
class CatalogFiles {
    /** `failed(error)` is told of a file that did not come. */
    constructor(failed) {
        __field(this, "failed", null);
        this.failed = failed;
    }
    versions() {
        /* preview of the year picker: the published index (approvals) takes over with the slices of the spec */
        return new __m["catalog/infrastructure/JsonCatalogRepository"](__bm(this, "text"), ["c01-1950", "c01-1953", "c01-1958", "c01-1965",
            "c01-1968", "c01-br-1970", "c01-br-1979", "k01"], ["coupe01"]).load();
    }
    /** `done(entries)`: the accessory catalogue, each entry with id, label and requires. */
    accessories(done) {
        var loader = null;
        var loader = new URLLoader();
        loader.addEventListener(Event.COMPLETE, function (e) {
            done(__as(JSON.parse(String(loader.data)), Array));
        });
        loader.addEventListener(IOErrorEvent.IO_ERROR, this.failed);
        loader.load(new URLRequest("assets/parts/accessories.json"));
    }
    text(path) {
        ;
        var __self = this;
        return new Promise(function (done, refused) {
            var loader = null;
            var loader = new URLLoader();
            loader.addEventListener(Event.COMPLETE, function (e) {
                done(String(loader.data));
            });
            loader.addEventListener(IOErrorEvent.IO_ERROR, __self.failed);
            loader.load(new URLRequest(path));
        });
    }
}
CatalogFiles.prototype.failed = null;
__m["catalog/infrastructure/CatalogFiles"] = CatalogFiles;
__registerClass("catalog.infrastructure.CatalogFiles", CatalogFiles);
})();
// capture/published/IPictureHandOver.hts
(() => {
var IPictureHandOver = __interface("IPictureHandOver", []);
__m["capture/published/IPictureHandOver"] = IPictureHandOver;
__registerClass("capture.published.IPictureHandOver", IPictureHandOver);
})();
// capture/infrastructure/PictureHandOver.hts
(() => {
/** The picture goes to the person: shown over the page, then shared or downloaded. */
class PictureHandOver {
    fileName(car) {
        return __m["capture/infrastructure/PictureDelivery"].fileName(car);
    }
    /** `seeThrough`: the picture has no background; `done(message)` says what happened. */
    give(picture, seeThrough, done) {
        __m["capture/infrastructure/PictureDialog"].show(picture.data, seeThrough);
        __m["capture/infrastructure/PictureDelivery"].send(picture, done);
    }
}
__implements(PictureHandOver, [__m["capture/published/IPictureHandOver"]]);
__m["capture/infrastructure/PictureHandOver"] = PictureHandOver;
__registerClass("capture.infrastructure.PictureHandOver", PictureHandOver);
})();
// capture/domain/IPictureSource.hts
(() => {
var IPictureSource = __interface("IPictureSource", []);
__m["capture/domain/IPictureSource"] = IPictureSource;
__registerClass("capture.domain.IPictureSource", IPictureSource);
})();
// capture/infrastructure/ViewPictureSource.hts
(() => {
/** The 3D view, without the page around it; asked to put a flat grey behind the car, it cuts the car out. */
class ViewPictureSource {
    /** `grey(level)` puts 0 black or 1 white behind the car and `pattern()` puts back what was there; null: no cut. */
    constructor(view, grey, pattern, unmark) {
        __field(this, "view", null);
        __field(this, "grey", null);
        __field(this, "pattern", null);
        __field(this, "unmark", null);
        this.view = view;
        this.grey = grey;
        this.pattern = pattern;
        this.unmark = unmark;
    }
    clearHighlight() {
        this.unmark();
    }
    shot() {
        var canvas = document.querySelector("html-stage canvas[data-stage3d]");
        if (this.grey != null)
            canvas = this.transparent(canvas);
        // WebGL discards the frame after compositing: draw and read it in the same task
        else
            this.view.render();
        return canvas.toDataURL("image/png");
    }
    restore() {
        if (this.grey == null)
            return;
        this.pattern();
        this.view.render();
    }
    /** Two renders, over black and over white: the alpha comes from what changes between them (CutOut). */
    transparent(source) {
        var over = null, level = 0;
        var over = [];
        var copy = document.createElement("canvas");
        var draw;
        for (var level = ((0) | 0); level < 2; (level = ((level + 1) | 0))) {
            this.grey(level);
            this.view.render();
            if (!draw) {
                copy.width = __am(source, "width");
                copy.height = __am(source, "height");
                draw = copy.getContext("2d", { willReadFrequently: true });
            }
            draw.drawImage(source, 0, 0);
            over.push(draw.getImageData(0, 0, __am(copy, "width"), __am(copy, "height")));
        }
        over[0].data.set(__m["capture/domain/CutOut"].recovered(over[0].data, over[1].data));
        draw.putImageData(over[0], 0, 0);
        return copy;
    }
}
ViewPictureSource.prototype.view = null;
ViewPictureSource.prototype.grey = null;
ViewPictureSource.prototype.pattern = null;
ViewPictureSource.prototype.unmark = null;
__implements(ViewPictureSource, [__m["capture/domain/IPictureSource"]]);
__m["capture/infrastructure/ViewPictureSource"] = ViewPictureSource;
__registerClass("capture.infrastructure.ViewPictureSource", ViewPictureSource);
})();
// catalog/published/VersionOffer.hts
(() => {
/** What the player may choose on a version. */
class VersionOffer {
    constructor(id, label, wheels, bumpers, accessories, openings, palette, limits, factory, partNames) {
        __field(this, "offered", null);
        __field(this, "title", null);
        __field(this, "rolling", null);
        __field(this, "guarding", null);
        __field(this, "extras", null);
        __field(this, "doors", null);
        __field(this, "shades", null);
        __field(this, "bounds", null);
        __field(this, "leaves", null);
        __field(this, "names", {});
        var node = null;
        this.offered = id;
        this.title = label;
        this.rolling = wheels.slice();
        this.guarding = bumpers.slice();
        this.extras = accessories.slice();
        this.doors = openings.slice();
        this.shades = palette;
        this.bounds = limits;
        this.leaves = factory;
        for (var node of __keys(partNames))
            this.names[node] = partNames[node];
        Object.freeze(this);
    }
    get id() {
        return this.offered;
    }
    get label() {
        return this.title;
    }
    get wheels() {
        return this.rolling.slice();
    }
    get bumpers() {
        return this.guarding.slice();
    }
    get accessories() {
        return this.extras.slice();
    }
    get openings() {
        var ids = null, door = null;
        var ids = [];
        for (var door of __values(this.doors))
            ids.push(new __m["shared/PartId"](door.node));
        return ids;
    }
    get palette() {
        return this.shades;
    }
    get height() {
        return this.bounds.height;
    }
    get tint() {
        return this.bounds.tint;
    }
    get factoryWheels() {
        return this.leaves.wheels;
    }
    get factoryBumpers() {
        return this.leaves.bumpers;
    }
    /** Suspension offset in centimetres. */
    get factoryHeight() {
        return ((this.leaves.height) | 0);
    }
    get wheelSettings() {
        return this.leaves.wheelSettings;
    }
    get wheelLimits() {
        return this.bounds.wheels;
    }
    get whitewall() {
        return this.leaves.whitewall;
    }
    /** The name shown to the player for a part of the car; null when it has none. */
    nameOf(part) {
        return part.value in this.names ? this.names[part.value] : null;
    }
    /** The role and label of a door or lid; null when the version has no such opening. */
    openingOf(part) {
        var door = null;
        for (var door of __values(this.doors)) {
            if (door.node == part.value)
                return door;
        }
        return null;
    }
}
VersionOffer.prototype.offered = null;
VersionOffer.prototype.title = null;
VersionOffer.prototype.rolling = null;
VersionOffer.prototype.guarding = null;
VersionOffer.prototype.extras = null;
VersionOffer.prototype.doors = null;
VersionOffer.prototype.shades = null;
VersionOffer.prototype.bounds = null;
VersionOffer.prototype.leaves = null;
__m["catalog/published/VersionOffer"] = VersionOffer;
__registerClass("catalog.published.VersionOffer", VersionOffer);
})();
// configuration/domain/IPlayerCarRepository.hts
(() => {
var IPlayerCarRepository = __interface("IPlayerCarRepository", []);
__m["configuration/domain/IPlayerCarRepository"] = IPlayerCarRepository;
__registerClass("configuration.domain.IPlayerCarRepository", IPlayerCarRepository);
})();
// configuration/domain/PlayerCarFactory.hts
(() => {
/** Makes a car of the player, always one the version accepts. */
class PlayerCarFactory {
    /** Farther than any limit: a saved number is brought this close before it is read as a whole one. */
    static FAR = ((1000000) | 0);
    standard(id, offer) {
        return new __m["configuration/domain/PlayerCar"](id, offer, __m["configuration/domain/FactoryChoices"].of(offer));
    }
    adapted(id, offer, from) {
        var adjusted = null;
        var adjusted = new __m["configuration/domain/ChoiceAdjustment"](offer, from);
        return new __m["configuration/domain/Adaptation"](new __m["configuration/domain/PlayerCar"](id, offer, adjusted.fitting), adjusted.leftOut);
    }
    /** `saved` may be anything that came out of the storage: what cannot be used is left as from the factory. */
    restored(id, offer, saved) {
        var adjusted = null;
        var adjusted = new __m["configuration/domain/ChoiceAdjustment"](offer, this.read(saved, __m["configuration/domain/FactoryChoices"].of(offer)));
        return new __m["configuration/domain/PlayerCar"](id, offer, adjusted.fitting);
    }
    /** The choices that were saved, each field with the right type; whether they fit is asked later. */
    read(saved, factory) {
        var data = null, changes = null, corrections = null, field = null, found = null;
        var data = saved != null && typeof saved == "object" ? saved : {};
        var changes = {};
        var corrections = this.corrected(factory);
        for (var field of __keys(corrections)) {
            if (field in data)
                changes[field] = corrections[field](data[field]);
        }
        var found = factory.changing(changes);
        if (typeof data.paintChosen == "boolean")
            return found;
        return found.changing({ paintChosen: !found.paint.equals(factory.paint) });
    }
    /** One correction for each field: it takes what was saved and gives a value of the field's type. */
    corrected(factory) {
        return { paint: this.colour(factory.paint), rim: this.colour(factory.rim),
            metallic: this.flag(factory.metallic), paintChosen: this.flag(factory.paintChosen),
            whitewall: this.flag(factory.whitewall), lights: this.flag(factory.lights),
            wheels: this.part(factory.wheels), bumper: this.part(factory.bumper),
            height: this.number(factory.height), tint: this.number(factory.tint),
            rimSize: this.number(factory.rimSize), profile: this.number(factory.profile), tyreWidth: this.number(factory.tyreWidth),
            offset: this.number(factory.offset), camber: this.number(factory.camber),
            accessories: __bm(this, "parts"), open: __bm(this, "parts") };
    }
    flag(fallback) {
        return function (value) { return typeof value == "boolean" ? value : fallback; };
    }
    /** A colour is a whole number of 24 bits. */
    colour(fallback) {
        return function (rgb) {
            return typeof rgb == "number" && rgb == (rgb & 0xffffff) ? new __m["shared/Color"](rgb) : fallback;
        };
    }
    part(fallback) {
        return function (name) { return typeof name == "string" ? new __m["shared/PartId"](name) : fallback; };
    }
    number(fallback) {
        fallback = ((fallback) | 0);
        return function (value) {
            return ((typeof value == "number" && isFinite(value) ? Math.max(-PlayerCarFactory.FAR, Math.min(PlayerCarFactory.FAR, value)) : fallback) | 0);
        };
    }
    parts(names) {
        var found = null;
        var found = [];
        for (var name of __values(__is(names /*@is*/, Array) ? names : [])) {
            if (typeof name == "string")
                found.push(new __m["shared/PartId"](name));
        }
        return found;
    }
}
__m["configuration/domain/PlayerCarFactory"] = PlayerCarFactory;
__registerClass("configuration.domain.PlayerCarFactory", PlayerCarFactory);
})();
// configuration/domain/IDice.hts
(() => {
var IDice = __interface("IDice", []);
__m["configuration/domain/IDice"] = IDice;
__registerClass("configuration.domain.IDice", IDice);
})();
// configuration/infrastructure/BrowserDice.hts
(() => {
/** The chance of the browser. */
class BrowserDice {
    next() {
        return Math.random();
    }
}
__implements(BrowserDice, [__m["configuration/domain/IDice"]]);
__m["configuration/infrastructure/BrowserDice"] = BrowserDice;
__registerClass("configuration.infrastructure.BrowserDice", BrowserDice);
})();
// configuration/infrastructure/LocalPlayerCarRepository.hts
(() => {
/**
 * The cars of the player in the storage of the browser, one document. It reads the raw text, because the
 * engine takes a broken or blocked storage for an empty one, and it leaves the SharedObject empty, because
 * the engine writes again every filled one when the page is left.
 */
class LocalPlayerCarRepository {
    static NAME = "createaclassic-cars";
    /** The engine puts this before the name of a SharedObject. */
    static KEY = "htmlscript.so:/" + LocalPlayerCarRepository.NAME;
    static SCHEMA = ((1) | 0);
    constructor(offers) {
        __field(this, "versions", null);
        __field(this, "cars", null);
        __field(this, "next", ((1) | 0));
        __field(this, "gone", {});
        __field(this, "known", null);
        __field(this, "seen", false);
        __field(this, "touched", false);
        __field(this, "broken", false);
        __field(this, "detached", false);
        this.versions = offers;
    }
    get unreadable() {
        this.read();
        return this.broken;
    }
    ids() {
        var names = null, name = null, found = null, each = null;
        ;
        var __self = this;
        this.read();
        var names = [];
        for (var name of __keys(this.cars)) {
            if (!this.gone.hasOwnProperty(name))
                names.push(name);
        }
        __sort(names, function (a, b) { return ((__self.numberOf(a) - __self.numberOf(b)) | 0); });
        var found = [];
        for (var each of __values(names))
            found.push(new __m["shared/PlayerCarId"](each));
        return found;
    }
    nextId() {
        this.read();
        return new __m["shared/PlayerCarId"]("car-" + (((this.next = ((this.next + 1) | 0)) - 1) | 0));
    }
    load(id) {
        var record = null;
        this.read();
        if (!this.cars.hasOwnProperty(id.value) || this.gone.hasOwnProperty(id.value))
            return null;
        var record = this.cars[id.value];
        return new __m["configuration/domain/PlayerCarFactory"]().restored(id, this.offerFor(record), record);
    }
    save(car) {
        this.read();
        this.cars[car.id.value] = __m["configuration/infrastructure/CarRecord"].of(car);
        delete this.gone[car.id.value];
        this.touched = true;
    }
    remove(id) {
        this.read();
        if (this.cars.hasOwnProperty(id.value))
            this.gone[id.value] = true;
    }
    /**
     * The number of the version is the text itself: what is under the key is compared with the last one this
     * tab read or wrote. A reading that fails is not another tab, and neither is a key never read.
     */
    get outdated() {
        this.read();
        if (!this.seen)
            return false;
        try {
            return localStorage.getItem(LocalPlayerCarRepository.KEY) != this.known;
        }
        catch (error) {
            return false;
        }
        return false;
    }
    write() {
        this.read();
        if (this.detached || this.broken || this.outdated)
            return false;
        return !this.touched || this.put(this.cars);
    }
    purge() {
        var kept = null, leaving = false, name = null;
        this.read();
        if (this.detached || this.broken || this.outdated)
            return false;
        var kept = {};
        var leaving = false;
        for (var name of __keys(this.cars)) {
            if (this.gone.hasOwnProperty(name))
                leaving = true;
            else
                kept[name] = this.cars[name];
        }
        if (!leaving)
            return true;
        if (!this.put(kept))
            return false;
        this.cars = kept;
        this.gone = {};
        return true;
    }
    detach() {
        this.detached = true;
    }
    /**
     * The raw text, under the first free `-backup-N`, straight to the storage and without the prefix of the
     * engine; read again to be sure. A copy is never written over, and the game never removes one.
     */
    backup() {
        var text = null, copy = null;
        try {
            var text = localStorage.getItem(LocalPlayerCarRepository.KEY);
            if (text == null || text == this.lastCopy())
                return true;
            var copy = LocalPlayerCarRepository.NAME + "-backup-" + (this.copies() + 1);
            localStorage.setItem(copy, text);
            return localStorage.getItem(copy) == text;
        }
        catch (error) {
            return false;
        }
        return false;
    }
    startOver() {
        this.read();
        if (!this.copied())
            return;
        this.detached = false;
        if (this.broken) {
            this.broken = false; // counts as absent: what the session has is written over it
            this.touched = true;
        }
        else {
            this.cars = null; // the saved cars come back, and the ids go on from where the session was
            this.gone = {};
            this.read();
        }
    }
    /** Once in a session: from then on the memory answers. */
    read() {
        var saved = null, name = null;
        if (this.cars != null)
            return;
        this.cars = {};
        try {
            this.known = localStorage.getItem(LocalPlayerCarRepository.KEY);
            this.seen = true;
            if (this.known == null)
                return;
            var saved = JSON.parse(this.known);
            if (__am(saved, "schema") !== LocalPlayerCarRepository.SCHEMA || !this.isMap(__am(saved, "cars")))
                throw new Error("not the cars of this schema");
            for (var name of __keys(__am(saved, "cars"))) {
                this.cars[name] = saved.cars[name];
                this.next = ((Math.max(this.next, this.numberOf(name) + 1)) | 0);
            }
            if (__is(saved.next /*@is*/, int))
                this.next = ((Math.max(this.next, __am(saved, "next"))) | 0);
        }
        catch (error) {
            this.broken = true;
        }
    }
    isMap(value) {
        return value != null && typeof value == "object" && !(__is(value /*@is*/, Array));
    }
    /** Writes the document with these cars, unless that is what is there already. */
    put(records) {
        var text = null;
        var text = JSON.stringify({ schema: LocalPlayerCarRepository.SCHEMA, next: this.next, cars: records });
        if (text == this.known)
            return true;
        if (!this.flushed(text, records))
            return false;
        this.known = text;
        return true;
    }
    /** Whether there is a copy of what is saved now, or nothing is saved. */
    copied() {
        var text = null;
        try {
            var text = localStorage.getItem(LocalPlayerCarRepository.KEY);
            return text == null || text == this.lastCopy();
        }
        catch (error) {
            return false;
        }
        return false;
    }
    copies() {
        var count = 0;
        var count = ((0) | 0);
        while (localStorage.getItem(LocalPlayerCarRepository.NAME + "-backup-" + (count + 1)) != null)
            (count = ((count + 1) | 0));
        return ((count) | 0);
    }
    lastCopy() {
        return localStorage.getItem(LocalPlayerCarRepository.NAME + "-backup-" + this.copies());
    }
    flushed(text, records) {
        var stored = null;
        var stored = null;
        try {
            stored = SharedObject.getLocal(LocalPlayerCarRepository.NAME);
            this.empty(stored);
            stored.data.schema = LocalPlayerCarRepository.SCHEMA;
            stored.data.next = this.next;
            stored.data.cars = records;
            stored.flush();
            return localStorage.getItem(LocalPlayerCarRepository.KEY) == text; // a blocked storage says it wrote and did not
        }
        catch (error) {
            return false;
        }
        finally {
            if (stored != null)
                this.empty(stored);
        }
        return false;
    }
    empty(stored) {
        var name = null;
        for (var name of __keys(stored.data))
            delete stored.data[name];
    }
    /** The version of the car, or the base one when the catalogue does not have it (R4.2.2). */
    offerFor(record) {
        var wanted = null;
        var wanted = record != null && __is(record.version /*@is*/, String) ? new __m["shared/VersionId"](__am(record, "version")) : null;
        return this.versions.offerOf(wanted != null && this.versions.has(wanted) ? wanted : this.versions.baseOf(this.versions.standardCar));
    }
    numberOf(name) {
        return ((int(name.substring(name.indexOf("-") + 1))) | 0);
    }
}
LocalPlayerCarRepository.prototype.versions = null;
LocalPlayerCarRepository.prototype.cars = null;
LocalPlayerCarRepository.prototype.next = ((1) | 0);
LocalPlayerCarRepository.prototype.known = null;
LocalPlayerCarRepository.prototype.seen = false;
LocalPlayerCarRepository.prototype.touched = false;
LocalPlayerCarRepository.prototype.broken = false;
LocalPlayerCarRepository.prototype.detached = false;
__implements(LocalPlayerCarRepository, [__m["configuration/domain/IPlayerCarRepository"]]);
__m["configuration/infrastructure/LocalPlayerCarRepository"] = LocalPlayerCarRepository;
__registerClass("configuration.infrastructure.LocalPlayerCarRepository", LocalPlayerCarRepository);
})();
// configuration/infrastructure/SetupMigration.hts
(() => {
/**
 * The one save of the game before there was a garage, under `classic01-setup`. Only the raw text is read:
 * through a SharedObject the engine would write it again when the page is left.
 */
class SetupMigration {
    static KEY = "htmlscript.so:/classic01-setup";
    /** The fields that are written the same way before and now. */
    static SAME = ["paint", "metallic", "rim", "wheels", "bumper", "height", "tint", "lights",
        "rimSize", "profile", "tyreWidth", "offset", "camber", "whitewall"];
    constructor(offers) {
        __field(this, "versions", null);
        __field(this, "broken", false);
        this.versions = offers;
    }
    /** The warning of the last read: there is an old save and it cannot be used. */
    get unreadable() {
        return this.broken;
    }
    /** Null when there is nothing to migrate. */
    read() {
        var setup = null, car = null, field = null, factory = 0, environment = null;
        var setup = this.found();
        if (setup == null)
            return null;
        var car = { version: this.versions.baseOf(this.versions.standardCar).value, accessories: this.chosen(__am(setup, "accessories")),
            open: this.chosen(__am(setup, "open")) };
        for (var field of __values(SetupMigration.SAME)) {
            if (field in setup)
                car[field] = setup[field];
        }
        var factory = ((this.versions.offerOf(this.versions.baseOf(this.versions.standardCar)).palette.colors[0].rgb) >>> 0);
        if ("paint" in setup)
            car.paintChosen = __am(setup, "paint") != factory;
        var environment = __is(setup.environment /*@is*/, String) ? setup.environment : null;
        return new __m["configuration/infrastructure/MigratedSetup"](car, environment, __am(setup, "showroom") === true);
    }
    /** The setup under the old key; null when there is none or it cannot be used. */
    found() {
        var raw = null, document = null;
        this.broken = false;
        try {
            var raw = localStorage.getItem(SetupMigration.KEY);
            if (raw == null)
                return null;
            var document = JSON.parse(raw);
            if (!this.isMap(document) || ("setup" in document && !this.isMap(__am(document, "setup"))))
                throw new Error("not a save");
            return "setup" in document ? document.setup : null;
        }
        catch (error) {
            this.broken = true;
        }
        return null;
    }
    isMap(value) {
        return value != null && typeof value == "object" && !(__is(value /*@is*/, Array));
    }
    /** The old sets are `{id: true}`; the new ones are lists. */
    chosen(set) {
        var found = null, id = null;
        var found = [];
        for (var id of __keys(set)) {
            if (set[id])
                found.push(id);
        }
        return found;
    }
}
SetupMigration.prototype.versions = null;
SetupMigration.prototype.broken = false;
__m["configuration/infrastructure/SetupMigration"] = SetupMigration;
__registerClass("configuration.infrastructure.SetupMigration", SetupMigration);
})();
// garage/domain/IGarageRepository.hts
(() => {
var IGarageRepository = __interface("IGarageRepository", []);
__m["garage/domain/IGarageRepository"] = IGarageRepository;
__registerClass("garage.domain.IGarageRepository", IGarageRepository);
})();
// garage/infrastructure/LocalGarageRepository.hts
(() => {
/**
 * The garage in the storage of the browser. It reads the raw text, because the engine takes a broken or
 * blocked storage for an empty one, and it leaves the SharedObject empty, because the engine writes again
 * every filled one when the page is left.
 */
class LocalGarageRepository {
    static NAME = "createaclassic-garage";
    /** The engine puts this before the name of a SharedObject. */
    static KEY = "htmlscript.so:/" + LocalGarageRepository.NAME;
    static SCHEMA = ((1) | 0);
    /** The capacity is a rule of the game, not something saved. */
    constructor(capacity) {
        __field(this, "slots", 0);
        __field(this, "memory", null);
        __field(this, "found", null);
        __field(this, "known", null);
        __field(this, "seen", false);
        __field(this, "alreadyRead", false);
        __field(this, "broken", false);
        __field(this, "detached", false);
        capacity = ((capacity) | 0);
        this.slots = ((capacity) | 0);
    }
    get unreadable() {
        this.read();
        return this.broken;
    }
    /**
     * The number of the version is the text itself: what is under the key is compared with the last one this
     * tab read or wrote. A reading that fails is not another tab, and neither is a key never read.
     */
    get outdated() {
        this.read();
        if (!this.seen)
            return false;
        try {
            return localStorage.getItem(LocalGarageRepository.KEY) != this.known;
        }
        catch (error) {
            return false;
        }
        return false;
    }
    load() {
        var records = null;
        this.read();
        var records = this.memory != null ? this.memory : this.found;
        return records != null ? this.garageOf(records) : null;
    }
    save(garage) {
        var item = null;
        this.memory = [];
        for (var item of __values(garage.items())) {
            this.memory.push({ id: item.id.value, label: item.label.text, slot: item.slot, suggested: item.suggested });
        }
    }
    write() {
        var text = null;
        this.read();
        if (this.detached || this.broken || this.outdated)
            return false;
        if (this.memory == null)
            return true;
        var text = JSON.stringify({ schema: LocalGarageRepository.SCHEMA, items: this.memory });
        if (text == this.known)
            return true;
        if (!this.flushed(text))
            return false;
        this.known = text;
        return true;
    }
    detach() {
        this.detached = true;
    }
    /**
     * The raw text, under the first free `-backup-N`, straight to the storage and without the prefix of the
     * engine; read again to be sure. A copy is never written over, and the game never removes one.
     */
    backup() {
        var text = null, copy = null;
        try {
            var text = localStorage.getItem(LocalGarageRepository.KEY);
            if (text == null || text == this.lastCopy())
                return true;
            var copy = LocalGarageRepository.NAME + "-backup-" + (this.copies() + 1);
            localStorage.setItem(copy, text);
            return localStorage.getItem(copy) == text;
        }
        catch (error) {
            return false;
        }
        return false;
    }
    startOver() {
        this.read();
        if (!this.copied())
            return;
        this.detached = false;
        if (this.broken) {
            this.broken = false; // counts as absent: what the session saved is written over it
        }
        else {
            this.memory = null; // the saved garage comes back
            this.alreadyRead = false;
            this.read();
        }
    }
    /** Once in a session: from then on the memory answers. */
    read() {
        var saved = null;
        if (this.alreadyRead)
            return;
        this.alreadyRead = true;
        try {
            this.known = localStorage.getItem(LocalGarageRepository.KEY);
            this.seen = true;
            if (this.known == null)
                return;
            var saved = JSON.parse(this.known);
            if (__am(saved, "schema") !== LocalGarageRepository.SCHEMA || !(__is(saved.items /*@is*/, Array)))
                throw new Error("not a garage of this schema");
            this.garageOf(__am(saved, "items")); // what the aggregate refuses cannot be read
            this.found = __am(saved, "items");
        }
        catch (error) {
            this.broken = true;
        }
    }
    /** Whether there is a copy of what is saved now, or nothing is saved. */
    copied() {
        var text = null;
        try {
            var text = localStorage.getItem(LocalGarageRepository.KEY);
            return text == null || text == this.lastCopy();
        }
        catch (error) {
            return false;
        }
        return false;
    }
    copies() {
        var count = 0;
        var count = ((0) | 0);
        while (localStorage.getItem(LocalGarageRepository.NAME + "-backup-" + (count + 1)) != null)
            (count = ((count + 1) | 0));
        return ((count) | 0);
    }
    lastCopy() {
        return localStorage.getItem(LocalGarageRepository.NAME + "-backup-" + this.copies());
    }
    flushed(text) {
        var stored = null;
        var stored = null;
        try {
            stored = SharedObject.getLocal(LocalGarageRepository.NAME);
            this.empty(stored);
            stored.data.schema = LocalGarageRepository.SCHEMA;
            stored.data.items = this.memory;
            stored.flush();
            return localStorage.getItem(LocalGarageRepository.KEY) == text; // a blocked storage says it wrote and did not
        }
        catch (error) {
            return false;
        }
        finally {
            if (stored != null)
                this.empty(stored);
        }
        return false;
    }
    empty(stored) {
        var name = null;
        for (var name of __keys(stored.data))
            delete stored.data[name];
    }
    garageOf(records) {
        var items = null, record = null;
        var items = [];
        for (var record of __values(records))
            items.push(this.itemOf(record));
        return new __m["garage/domain/Garage"](this.slots, items);
    }
    itemOf(record) {
        if (!(__is(record.id /*@is*/, String)) || !(__is(record.label /*@is*/, String)) || !(__is(record.slot /*@is*/, int))) {
            throw new Error("not an item of the garage");
        }
        return new __m["garage/domain/StoredItem"](new __m["garage/domain/ItemId"](__am(record, "id")), new __m["garage/domain/Label"](__am(record, "label")), __am(record, "slot"), __am(record, "suggested") === true);
    }
}
LocalGarageRepository.prototype.slots = 0;
LocalGarageRepository.prototype.memory = null;
LocalGarageRepository.prototype.found = null;
LocalGarageRepository.prototype.known = null;
LocalGarageRepository.prototype.seen = false;
LocalGarageRepository.prototype.alreadyRead = false;
LocalGarageRepository.prototype.broken = false;
LocalGarageRepository.prototype.detached = false;
__implements(LocalGarageRepository, [__m["garage/domain/IGarageRepository"]]);
__m["garage/infrastructure/LocalGarageRepository"] = LocalGarageRepository;
__registerClass("garage.infrastructure.LocalGarageRepository", LocalGarageRepository);
})();
// scene/infrastructure/EnvironmentLoader.hts
(() => {
/** The places the car can stand in: backdrop, reflections and the lighting that goes with them. */
class EnvironmentLoader {
    constructor() {
        __field(this, "cache", {});
        __field(this, "painted", new __m["scene/infrastructure/PaintedSky"]());
        __field(this, "images", {});
        __field(this, "grounds", {});
        __field(this, "waiting", {});
    }
    static DEFAULT = "studio_small_08";
    static FACES = ["px", "nx", "py", "ny", "pz", "nz"];
    static SIZE = ((256) | 0);
    /**
     * photo: cubemap images; otherwise painted here. tone: brightness of the backdrop behind the title.
     * backdrop multiplies the sky only; reflections keep the full map.
     * pano: one equirectangular photo, drawn by PanoramaBackdrop with ground.jpg in front of it; turn rotates the
     * photo, tile is the metres one repeat of the ground covers; lift, near and far are explained in PanoramaBackdrop.
     * saturation (colour kept) and highlight (share kept above a light grey) tame what the car reflects,
     * where grass would tint the chrome; glass is how much the windows mirror, where the sky would blow them out.
     */
    static LIST = {
        studio_small_08: { photo: true, tone: "light", backdrop: 0xe6e6e6, floor: 0x8d9096, shine: 0.08,
            light: 0xffffff, intensity: 0.75, ambient: 0.55, fill: 0xffffff, x: -0.45, y: -0.8, z: -0.4 },
        brown_photostudio_02: { photo: true, tone: "dark", backdrop: 0xe0e0e0, floor: 0x9b948a, shine: 0.08,
            light: 0xfff1de, intensity: 0.7, ambient: 0.55, fill: 0xf6efe6, x: -0.3, y: -0.8, z: -0.55 },
        sunset: { photo: false, tone: "dark", backdrop: 0xffffff, floor: 0x5a3d38, shine: 0.14,
            light: 0xffbe8c, intensity: 1.2, ambient: 0.66, fill: 0xe3c0cc, x: 0.7, y: -0.45, z: 0.3 },
        night: { photo: false, tone: "dark", backdrop: 0xffffff, floor: 0x1a2130, shine: 0.3,
            light: 0xa9c6ff, intensity: 0.8, ambient: 0.42, fill: 0x8ea6d6, x: -0.5, y: -0.75, z: -0.35 },
        white_studio: { photo: false, tone: "light", backdrop: 0xffffff, floor: 0xc9cac8, shine: 0.05,
            light: 0xffffff, intensity: 0.55, ambient: 0.62, fill: 0xffffff, x: -0.35, y: -0.85, z: -0.4 },
        spiaggia_di_mondello: { pano: true, tone: "light", backdrop: 0xffffff, floor: 0x000000, shine: 0, turn: -0.2, tile: 3, sunShadow: 0.9,
            light: 0xfff4e2, intensity: 0.95, ambient: 0.6, fill: 0xdfe8f5, x: -0.86, y: -0.42, z: -0.28 },
        zwartkops_straight_afternoon: { pano: true, tone: "light", backdrop: 0xffffff, floor: 0x000000, shine: 0, turn: -0.17, tile: 3, sunShadow: 0.95,
            light: 0xfff6ea, intensity: 0.95, ambient: 0.55, fill: 0xdde7f6, x: -0.60, y: -0.80, z: -0.08 },
        rural_asphalt_road: { pano: true, tone: "light", backdrop: 0xffffff, floor: 0x000000, shine: 0, turn: -0.52, tile: 3, lift: 3, far: 13, saturation: 0.3, highlight: 0.15, glass: 0.35, sunShadow: 0.95,
            light: 0xfff6e8, intensity: 0.95, ambient: 0.55, fill: 0xe0e8f2, x: 0.48, y: -0.71, z: -0.51 },
        german_town_street: { pano: true, tone: "light", backdrop: 0xffffff, floor: 0x000000, shine: 0, turn: -0.3, tile: 3, far: 13, sunShadow: 0.7,
            light: 0xfff2de, intensity: 0.85, ambient: 0.6, fill: 0xdfe6f0, x: -0.56, y: -0.32, z: -0.77 },
        dirt_bike_track_01: { pano: true, tone: "light", backdrop: 0xffffff, floor: 0x000000, shine: 0, turn: -0.2, tile: 3, sunShadow: 0.9,
            light: 0xffe9c8, intensity: 0.95, ambient: 0.58, fill: 0xe8dfd0, x: -0.85, y: -0.46, z: -0.27 },
        // no sky and no platform: reflections come from the painted white studio
        no_background: { none: true, tone: "dark", backdrop: 0xffffff, floor: 0x000000, shine: 0,
            light: 0xffffff, intensity: 0.6, ambient: 0.6, fill: 0xffffff, x: -0.35, y: -0.85, z: -0.4 }
    };
    /** Every environment the game can show. */
    static offered() {
        var found = null, id = null;
        var found = [];
        for (var id of __keys(EnvironmentLoader.LIST))
            found.push(new __m["shared/EnvironmentId"](id));
        return found;
    }
    static has(id) {
        return EnvironmentLoader.LIST.hasOwnProperty(id);
    }
    static settings(id) {
        return EnvironmentLoader.LIST[id];
    }
    image(id) {
        return this.images[id];
    }
    ground(id) {
        return this.grounds[id];
    }
    /** Calls done(map) once the environment is available, or done(null) if its images fail. */
    load(id, done) {
        if (this.cache[id]) {
            done(this.cache[id]);
            return;
        }
        if (this.waiting[id]) {
            this.waiting[id].push(done);
            return;
        }
        this.waiting[id] = [done];
        if (EnvironmentLoader.LIST[id].photo)
            this.loadPhoto(id);
        else if (EnvironmentLoader.LIST[id].pano)
            this.loadPanorama(id);
        else if (EnvironmentLoader.LIST[id].none)
            this.finish(id, this.painted.paint("white_studio"));
        else
            this.finish(id, this.painted.paint(id));
    }
    finish(id, map) {
        var list = null, done = null;
        var list = this.waiting[id];
        delete this.waiting[id];
        if (map)
            this.cache[id] = map;
        for (var done of __values(list))
            done(map);
    }
    loadPanorama(id) {
        var pending = 0, failed = false, done = null;
        ;
        var __self = this;
        var pending = ((2) | 0);
        var failed = false;
        var done = function (ok) {
            if (!ok)
                failed = true;
            if ((pending = ((pending - 1) | 0)) > 0)
                return;
            __self.finish(id, failed ? null : __self.reflections(__self.images[id], EnvironmentLoader.LIST[id]));
        };
        this.loadPicture("assets/env/" + id + "/pano.jpg", this.images, id, done);
        this.loadPicture("assets/env/" + id + "/ground.jpg", this.grounds, id, done);
    }
    loadPicture(url, into, id, done) {
        var image = document.createElement("img");
        image.crossOrigin = "anonymous";
        image.onload = function () {
            into[id] = image;
            done(true);
        };
        image.onerror = function () {
            done(false);
        };
        image.src = url;
    }
    /** Cube faces for the reflections, sampled from a reduced copy of the panorama (same turn). */
    reflections(image, look) {
        var turn = NaN, width = 0, height = 0, faces = null, side = 0, data = null, j = 0, i = 0, u = NaN, v = NaN, x = NaN, y = NaN, z = NaN, across = NaN, down = NaN, at = 0;
        var turn = __am(look, "turn");
        var width = ((1024) | 0);
        var height = ((512) | 0);
        var canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        var draw = canvas.getContext("2d", { willReadFrequently: true });
        draw.imageSmoothingQuality = "high";
        draw.drawImage(image, 0, 0, width, height);
        var pixels = draw.getImageData(0, 0, width, height).data;
        if (look.saturation || look.highlight)
            this.tame(pixels, look.saturation || 1, look.highlight || 1);
        var faces = [];
        for (var side = ((0) | 0); side < 6; (side = ((side + 1) | 0))) {
            var data = new BitmapData(EnvironmentLoader.SIZE, EnvironmentLoader.SIZE, false, 0);
            data.lock();
            for (var j = ((0) | 0); j < EnvironmentLoader.SIZE; (j = ((j + 1) | 0))) {
                for (var i = ((0) | 0); i < EnvironmentLoader.SIZE; (i = ((i + 1) | 0))) {
                    var u = (i + 0.5) / EnvironmentLoader.SIZE * 2 - 1;
                    var v = (j + 0.5) / EnvironmentLoader.SIZE * 2 - 1;
                    var x = side == 0 ? 1 : side == 1 ? -1 : side == 5 ? -u : u;
                    var y = side == 2 ? 1 : side == 3 ? -1 : -v;
                    var z = side == 0 ? -u : side == 1 ? u : side == 2 ? v : side == 3 ? -v : side == 4 ? 1 : -1;
                    // the renderer samples the cube with z mirrored: this texel is seen towards (x, y, -z)
                    var across = 0.5 + Math.atan2(x, z) / (Math.PI * 2) + turn;
                    var down = 0.5 - Math.asin(y / Math.sqrt(x * x + y * y + z * z)) / Math.PI;
                    var at = (((Math.min(height - 1, int(down * height)) * width + int((across - Math.floor(across)) * width) % width) * 4) | 0);
                    data.setPixel32(i, j, 0xff000000 + pixels[at] * 65536 + pixels[at + 1] * 256 + pixels[at + 2]);
                }
            }
            data.unlock();
            faces.push(data);
        }
        return this.painted.cube(faces);
    }
    /** Greys the colours towards their brightness and flattens what is lighter than LIGHT. */
    tame(pixels, saturation, highlight) {
        var i = 0, grey = NaN, scale = NaN, c = 0;
        const LIGHT = ((150) | 0);
        for (var i = ((0) | 0); i < pixels.length; (i = ((i + (4)) | 0))) {
            var grey = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
            var scale = grey > LIGHT ? (LIGHT + (grey - LIGHT) * highlight) / grey : 1;
            for (var c = ((0) | 0); c < 3; (c = ((c + 1) | 0)))
                pixels[i + c] = (grey + (pixels[i + c] - grey) * saturation) * scale;
        }
    }
    loadPhoto(id) {
        var faces = null, pending = 0, failed = false, i = 0;
        ;
        var __self = this;
        var faces = [];
        var pending = ((EnvironmentLoader.FACES.length) | 0);
        var failed = false;
        for (var i = ((0) | 0); i < EnvironmentLoader.FACES.length; (i = ((i + 1) | 0))) {
            this.loadFace("assets/env/" + id + "/" + EnvironmentLoader.FACES[i] + ".png", i, function (index, data) {
                index = ((index) | 0);
                if (data)
                    faces[index] = data;
                else
                    failed = true;
                if ((pending = ((pending - 1) | 0)) > 0)
                    return;
                __self.finish(id, failed ? null : __self.painted.cube(faces));
            });
        }
    }
    loadFace(url, index, done) {
        var loader = null;
        index = ((index) | 0);
        var loader = new Loader();
        loader.contentLoaderInfo.addEventListener(Event.COMPLETE, function (e) {
            done(index, (__as(loader.content, Bitmap)).bitmapData);
        });
        loader.contentLoaderInfo.addEventListener(IOErrorEvent.IO_ERROR, function (e) {
            done(index, null);
        });
        // CORS mode: in a sandboxed frame the faces would otherwise taint WebGL
        loader.load(new URLRequest(url), { checkPolicyFile: true });
    }
}
__m["scene/infrastructure/EnvironmentLoader"] = EnvironmentLoader;
__registerClass("scene.infrastructure.EnvironmentLoader", EnvironmentLoader);
})();
// scene/domain/IShowroomRepository.hts
(() => {
var IShowroomRepository = __interface("IShowroomRepository", []);
__m["scene/domain/IShowroomRepository"] = IShowroomRepository;
__registerClass("scene.domain.IShowroomRepository", IShowroomRepository);
})();
// scene/infrastructure/LocalShowroomRepository.hts
(() => {
/**
 * The showroom in the storage of the browser. It reads the raw text, because the engine takes a broken or
 * blocked storage for an empty one, and it leaves the SharedObject empty, because the engine writes again
 * every filled one when the page is left.
 */
class LocalShowroomRepository {
    static NAME = "createaclassic-showroom";
    /** The engine puts this before the name of a SharedObject. */
    static KEY = "htmlscript.so:/" + LocalShowroomRepository.NAME;
    static SCHEMA = ((1) | 0);
    /** The environments are a rule of the game, not something saved. */
    constructor(offer) {
        __field(this, "there", null);
        __field(this, "memory", null);
        __field(this, "found", null);
        __field(this, "known", null);
        __field(this, "seen", false);
        __field(this, "alreadyRead", false);
        __field(this, "broken", false);
        __field(this, "detached", false);
        this.there = offer;
    }
    get unreadable() {
        this.read();
        return this.broken;
    }
    load() {
        var record = null;
        this.read();
        var record = this.memory != null ? this.memory : this.found;
        return record != null ? this.showroomOf(record) : null;
    }
    save(showroom) {
        this.memory = { owner: showroom.owner.text, displayed: showroom.displayed.value,
            environment: showroom.requested.value, turntable: showroom.turntable };
    }
    /**
     * The number of the version is the text itself: what is under the key is compared with the last one this
     * tab read or wrote. A reading that fails is not another tab, and neither is a key never read.
     */
    get outdated() {
        this.read();
        if (!this.seen)
            return false;
        try {
            return localStorage.getItem(LocalShowroomRepository.KEY) != this.known;
        }
        catch (error) {
            return false;
        }
        return false;
    }
    write() {
        var text = null;
        this.read();
        if (this.detached || this.broken || this.outdated)
            return false;
        if (this.memory == null)
            return true;
        var text = JSON.stringify({ schema: LocalShowroomRepository.SCHEMA, owner: __am(this.memory, "owner"), displayed: __am(this.memory, "displayed"),
            environment: __am(this.memory, "environment"), turntable: __am(this.memory, "turntable") });
        if (text == this.known)
            return true;
        if (!this.flushed(text))
            return false;
        this.known = text;
        return true;
    }
    detach() {
        this.detached = true;
    }
    /**
     * The raw text, under the first free `-backup-N`, straight to the storage and without the prefix of the
     * engine; read again to be sure. A copy is never written over, and the game never removes one.
     */
    backup() {
        var text = null, copy = null;
        try {
            var text = localStorage.getItem(LocalShowroomRepository.KEY);
            if (text == null || text == this.lastCopy())
                return true;
            var copy = LocalShowroomRepository.NAME + "-backup-" + (this.copies() + 1);
            localStorage.setItem(copy, text);
            return localStorage.getItem(copy) == text;
        }
        catch (error) {
            return false;
        }
        return false;
    }
    startOver() {
        this.read();
        if (!this.copied())
            return;
        this.detached = false;
        if (this.broken) {
            this.broken = false; // counts as absent: what the session saved is written over it
        }
        else {
            this.memory = null; // the saved showroom comes back
            this.alreadyRead = false;
            this.read();
        }
    }
    /** Once in a session: from then on the memory answers. */
    read() {
        var saved = null;
        if (this.alreadyRead)
            return;
        this.alreadyRead = true;
        try {
            this.known = localStorage.getItem(LocalShowroomRepository.KEY);
            this.seen = true;
            if (this.known == null)
                return;
            var saved = JSON.parse(this.known);
            if (__am(saved, "schema") !== LocalShowroomRepository.SCHEMA)
                throw new Error("not a showroom of this schema");
            this.showroomOf(saved); // what the aggregate refuses cannot be read
            this.found = saved;
        }
        catch (error) {
            this.broken = true;
        }
    }
    /** Whether there is a copy of what is saved now, or nothing is saved. */
    copied() {
        var text = null;
        try {
            var text = localStorage.getItem(LocalShowroomRepository.KEY);
            return text == null || text == this.lastCopy();
        }
        catch (error) {
            return false;
        }
        return false;
    }
    copies() {
        var count = 0;
        var count = ((0) | 0);
        while (localStorage.getItem(LocalShowroomRepository.NAME + "-backup-" + (count + 1)) != null)
            (count = ((count + 1) | 0));
        return ((count) | 0);
    }
    lastCopy() {
        return localStorage.getItem(LocalShowroomRepository.NAME + "-backup-" + this.copies());
    }
    flushed(text) {
        var stored = null, name = null;
        var stored = null;
        try {
            stored = SharedObject.getLocal(LocalShowroomRepository.NAME);
            this.empty(stored);
            stored.data.schema = LocalShowroomRepository.SCHEMA;
            for (var name of __keys(this.memory))
                stored.data[name] = this.memory[name];
            stored.flush();
            return localStorage.getItem(LocalShowroomRepository.KEY) == text; // a blocked storage says it wrote and did not
        }
        catch (error) {
            return false;
        }
        finally {
            if (stored != null)
                this.empty(stored);
        }
        return false;
    }
    empty(stored) {
        var name = null;
        for (var name of __keys(stored.data))
            delete stored.data[name];
    }
    showroomOf(record) {
        var environment = null;
        if (!(__is(record.owner /*@is*/, String)) || !(__is(record.displayed /*@is*/, String)) || __am(record, "displayed") == "") {
            throw new Error("not a showroom");
        }
        var environment = __is(record.environment /*@is*/, String) ? new __m["shared/EnvironmentId"](__am(record, "environment")) : null;
        return new __m["scene/domain/Showroom"](new __m["scene/domain/OwnerName"](__am(record, "owner")), new __m["shared/PlayerCarId"](__am(record, "displayed")), this.there, environment, __am(record, "turntable") === true);
    }
}
LocalShowroomRepository.prototype.there = null;
LocalShowroomRepository.prototype.memory = null;
LocalShowroomRepository.prototype.found = null;
LocalShowroomRepository.prototype.known = null;
LocalShowroomRepository.prototype.seen = false;
LocalShowroomRepository.prototype.alreadyRead = false;
LocalShowroomRepository.prototype.broken = false;
LocalShowroomRepository.prototype.detached = false;
__implements(LocalShowroomRepository, [__m["scene/domain/IShowroomRepository"]]);
__m["scene/infrastructure/LocalShowroomRepository"] = LocalShowroomRepository;
__registerClass("scene.infrastructure.LocalShowroomRepository", LocalShowroomRepository);
})();
// scene/published/IShowroomSet.hts
(() => {
var IShowroomSet = __interface("IShowroomSet", []);
__m["scene/published/IShowroomSet"] = IShowroomSet;
__registerClass("scene.published.IShowroomSet", IShowroomSet);
})();
// scene/infrastructure/ShowroomSet.hts
(() => {
/** The showroom in 3D, without the car: platform, turntable, camera and the place around them. */
class ShowroomSet {
    /** `stage` takes the mouse for the camera and says how wide the page is. */
    constructor(view, stage) {
        __field(this, "view", null);
        __field(this, "studio", null);
        __field(this, "turntable", null);
        __field(this, "backdropShader", new __m["scene/infrastructure/PanoramaBackdrop"]());
        __field(this, "orbit", null);
        __field(this, "lit", null);
        __field(this, "target", new Vector3D(0, 0.68, 0));
        __field(this, "near", 1);
        var backdropMesh = null;
        this.view = view;
        view.backgroundColor = 0x14171d;
        // neutral dark sky until the chosen environment arrives
        view.scene.skyBox = new SkyBox(EnvironmentMap.gradient(0x0c0e13, 0x4a5160, 0x15171c, 128));
        view.camera.fieldOfView = 32;
        this.turntable = view.scene.addChild(new Object3D());
        this.studio = new __m["scene/infrastructure/Studio"](view.scene, this.turntable);
        this.backdropShader.camera = view.camera;
        this.backdropShader.view = view;
        var backdropMesh = new Mesh(new PlaneGeometry(2, 2), this.backdropShader);
        backdropMesh.mouseEnabled = false;
        backdropMesh.visible = false;
        view.scene.addChild(backdropMesh);
        view.camera.x = 4.6;
        view.camera.y = 2.7;
        view.camera.z = 6.4;
        this.orbit = new OrbitController(view.camera, this.target);
        this.orbit.minTiltAngle = 2;
        this.orbit.minDistance = 4.2;
        this.orbit.maxDistance = 16;
        this.orbit.distance = stage.stageWidth < stage.stageHeight * 1.2 ? 11.5 : 8.8;
        this.orbit.attach(stage);
        this.lit = new __m["scene/infrastructure/SceneLighting"](view, this.studio, this.backdropShader, backdropMesh, this.orbit);
    }
    get lighting() {
        return this.lit;
    }
    get backdrop() {
        return this.backdropShader;
    }
    get shadows() {
        return [this.studio.sunShadow, this.studio.contactShadow];
    }
    aim(height, closeness) {
        this.target.y = height;
        // the smallest distance gives way first, or it would hold the camera back
        this.orbit.minDistance = 4.2 * closeness;
        this.orbit.distance = this.orbit.distance * closeness / this.near;
        this.near = closeness;
    }
    /** Puts something on the platform. */
    stand(object) {
        this.turntable.addChild(object);
    }
    /** One frame: the platform goes round when `turning`, and the cast shadow goes with it. */
    turn(turning) {
        if (turning)
            this.turntable.rotationY += 0.25;
        this.studio.sunShadow.rotationY = this.turntable.rotationY;
    }
    /** The platform goes back to where it started. */
    rest() {
        this.turntable.rotationY = 0;
    }
    camera() {
        return { pan: this.orbit.panAngle, tilt: this.orbit.tiltAngle, distance: this.orbit.distance };
    }
    lookFrom(pan, tilt, distance) {
        this.orbit.panAngle = pan;
        this.orbit.tiltAngle = tilt;
        this.orbit.distance = distance;
    }
}
ShowroomSet.prototype.view = null;
ShowroomSet.prototype.studio = null;
ShowroomSet.prototype.turntable = null;
ShowroomSet.prototype.orbit = null;
ShowroomSet.prototype.lit = null;
ShowroomSet.prototype.near = 1;
__implements(ShowroomSet, [__m["scene/published/IShowroomSet"]]);
__m["scene/infrastructure/ShowroomSet"] = ShowroomSet;
__registerClass("scene.infrastructure.ShowroomSet", ShowroomSet);
})();
// scene/published/EnvironmentOffer.hts
(() => {
/** The environments there are to choose from, and the one that stands in for an unknown one. */
class EnvironmentOffer {
    constructor(ids, standard) {
        __field(this, "offered", null);
        __field(this, "fallback", null);
        this.offered = ids.slice();
        this.fallback = standard;
        if (!this.offers(standard))
            throw new __m["shared/DomainError"]("A4", "the default environment is not among the offered ones");
        Object.freeze(this);
    }
    get ids() {
        return this.offered.slice();
    }
    get standard() {
        return this.fallback;
    }
    offers(id) {
        var each = null;
        for (var each of __values(this.offered)) {
            if (each.equals(id))
                return true;
        }
        return false;
    }
    /** The environment asked for when there is such a one, the default otherwise (A4). */
    choose(id) {
        return this.offers(id) ? id : this.fallback;
    }
    equals(other) {
        var id = null;
        if (other == null || !this.fallback.equals(other.standard) || other.ids.length != this.offered.length)
            return false;
        for (var id of __values(other.ids)) {
            if (!this.offers(id))
                return false;
        }
        return true;
    }
}
EnvironmentOffer.prototype.offered = null;
EnvironmentOffer.prototype.fallback = null;
__m["scene/published/EnvironmentOffer"] = EnvironmentOffer;
__registerClass("scene.published.EnvironmentOffer", EnvironmentOffer);
})();
// shared/CarModelId.hts
(() => {
/** The name that identifies a model of car: a value, compared by what it says. */
class CarModelId {
    constructor(value) {
        __field(this, "name", null);
        this.name = value;
        Object.freeze(this);
    }
    get value() {
        return this.name;
    }
    equals(other) {
        return other != null && other.value == this.name;
    }
}
CarModelId.prototype.name = null;
__m["shared/CarModelId"] = CarModelId;
__registerClass("shared.CarModelId", CarModelId);
})();
// shared/EnvironmentId.hts
(() => {
/** The name that identifies an environment: a value, compared by what it says. */
class EnvironmentId {
    constructor(value) {
        __field(this, "name", null);
        this.name = value;
        Object.freeze(this);
    }
    get value() {
        return this.name;
    }
    equals(other) {
        return other != null && other.value == this.name;
    }
}
EnvironmentId.prototype.name = null;
__m["shared/EnvironmentId"] = EnvironmentId;
__registerClass("shared.EnvironmentId", EnvironmentId);
})();
// shared/PlayerCarId.hts
(() => {
/** The name that identifies one car of the player: a value, compared by what it says. */
class PlayerCarId {
    constructor(value) {
        __field(this, "name", null);
        this.name = value;
        Object.freeze(this);
    }
    get value() {
        return this.name;
    }
    equals(other) {
        return other != null && other.value == this.name;
    }
}
PlayerCarId.prototype.name = null;
__m["shared/PlayerCarId"] = PlayerCarId;
__registerClass("shared.PlayerCarId", PlayerCarId);
})();
// shared/VersionId.hts
(() => {
/** The name that identifies a version of the car: a value, compared by what it says. */
class VersionId {
    constructor(value) {
        __field(this, "name", null);
        this.name = value;
        Object.freeze(this);
    }
    get value() {
        return this.name;
    }
    equals(other) {
        return other != null && other.value == this.name;
    }
}
VersionId.prototype.name = null;
__m["shared/VersionId"] = VersionId;
__registerClass("shared.VersionId", VersionId);
})();
// app/Saving.hts
(() => {
/**
 * The only door to the storage (design 2.10, c). The use cases keep what they changed in the memory of
 * the session, and end by asking for a commit. What could not be written stays pending, and the next
 * commit, of any use case, writes it: there is no other way to try again.
 */
class Saving {
    constructor(cars, garages, showrooms, events) {
        __field(this, "cars", null);
        __field(this, "garages", null);
        __field(this, "showrooms", null);
        __field(this, "events", null);
        __field(this, "state", __m["app/SavingStatus"].SAVED);
        __field(this, "stopped", false);
        this.cars = cars;
        this.garages = garages;
        this.showrooms = showrooms;
        this.events = events;
    }
    get status() {
        return this.state;
    }
    /** Stops for good: the three repositories are detached, and no commit tries again. */
    stop(reason) {
        this.stopped = true;
        this.cars.detach();
        this.garages.detach();
        this.showrooms.detach();
        this.become(reason);
    }
    /**
     * The one way out of a session that stopped because the save could not be read: only after the three
     * documents were copied.
     */
    restart() {
        this.cars.startOver();
        this.garages.startOver();
        this.showrooms.startOver();
        this.stopped = false;
        this.become(__m["app/SavingStatus"].SAVED);
    }
    /**
     * Writes what changed, first what the others point at and last what is taken out, and stops at the first
     * that fails: no saved garage ever cites a car that already left the document. The three are asked about
     * another tab before any of them writes; after a false, the same question tells it from a full storage.
     */
    commit() {
        var written = false;
        if (this.stopped || this.stoppedByAnotherTab())
            return false;
        var written = this.cars.write() && this.garages.write() && this.showrooms.write() && this.cars.purge();
        if (written)
            this.become(__m["app/SavingStatus"].SAVED);
        else if (!this.stoppedByAnotherTab())
            this.become(__m["app/SavingStatus"].RETRYING);
        return written;
    }
    /** Whether another tab wrote after this one; if so, this one stops for good. */
    stoppedByAnotherTab() {
        if (!this.cars.outdated && !this.garages.outdated && !this.showrooms.outdated)
            return false;
        this.stop(__m["app/SavingStatus"].OTHER_TAB);
        return true;
    }
    become(next) {
        var change = null;
        if (next == this.state)
            return;
        var change = new __m["app/SavingChanged"](this.state, next);
        this.state = next;
        this.events.publish([change]);
    }
}
Saving.prototype.cars = null;
Saving.prototype.garages = null;
Saving.prototype.showrooms = null;
Saving.prototype.events = null;
Saving.prototype.stopped = false;
__m["app/Saving"] = Saving;
__registerClass("app.Saving", Saving);
})();
// app/ChangeVersion.hts
(() => {
/**
 * The year of the car on display (preview, before design 4.1 is all there): the model of the other year is
 * brought first, and only then ReplaceCar trades the car. What the year does not offer is accepted without
 * asking. Answers "changed", "failed" or "unchanged"; only "changed" means that anything changed.
 */
class ChangeVersion {
    constructor(catalog, cars, showrooms, replace, models) {
        __field(this, "catalog", null);
        __field(this, "cars", null);
        __field(this, "showrooms", null);
        __field(this, "replace", null);
        __field(this, "models", null);
        __field(this, "working", false);
        this.catalog = catalog;
        this.cars = cars;
        this.showrooms = showrooms;
        this.replace = replace;
        this.models = models;
    }
    /** A change asked for while another one is loading is ignored: the screen holds the buttons meanwhile. */
    async execute(version) {
        var out = null, accepted = null, unseen = null;
        if (this.working || !this.catalog.has(version) || !this.catalog.isAvailable(version))
            return "unchanged";
        var out = this.showrooms.load().displayed;
        if (this.cars.load(out).version.equals(version))
            return "unchanged";
        this.working = true;
        try {
            await this.models.prepare(this.catalog.offerOf(version), this.catalog.mountSheetOf(version));
            var accepted = this.replace.preview(out, version);
            var unseen = await this.replace.execute(out, version, accepted);
            /* the player changed the car while its files loaded */
            while (unseen != null && unseen.length > 0) {
                accepted = accepted.concat(unseen);
                unseen = await this.replace.execute(out, version, accepted);
            }
            this.working = false;
            return unseen == null ? "failed" : "changed";
        }
        catch (error) {
            this.working = false;
            return "failed";
        }
        return "failed";
    }
}
ChangeVersion.prototype.catalog = null;
ChangeVersion.prototype.cars = null;
ChangeVersion.prototype.showrooms = null;
ChangeVersion.prototype.replace = null;
ChangeVersion.prototype.models = null;
ChangeVersion.prototype.working = false;
__m["app/ChangeVersion"] = ChangeVersion;
__registerClass("app.ChangeVersion", ChangeVersion);
})();
// app/ChangeCar.hts
(() => {
/**
 * Puts another model of car on display. Each model keeps its own car in the garage, so going back finds it
 * as it was left; the first time, a car as it leaves the factory is made. As with the year, the files come
 * first: a file that fails leaves everything as it was. Answers "changed", "failed" or "unchanged".
 */
class ChangeCar {
    constructor(catalog, cars, garages, showrooms, adding, displaying, models, files, stage, standIn) {
        __field(this, "catalog", null);
        __field(this, "cars", null);
        __field(this, "garages", null);
        __field(this, "showrooms", null);
        __field(this, "adding", null);
        __field(this, "displaying", null);
        __field(this, "planner", new __m["assembly/domain/MountPlanner"]());
        __field(this, "models", null);
        __field(this, "files", null);
        __field(this, "stage", null);
        __field(this, "standIn", null);
        __field(this, "working", false);
        this.catalog = catalog;
        this.cars = cars;
        this.garages = garages;
        this.showrooms = showrooms;
        this.adding = adding;
        this.displaying = displaying;
        this.models = models;
        this.files = files;
        this.stage = stage;
        this.standIn = standIn;
    }
    async execute(car) {
        var kept = null, version = null, plan = null, missing = null, file = null;
        if (this.working || !this.offered(car) || this.shows(car))
            return "unchanged";
        this.working = true;
        try {
            var kept = this.keptOf(car);
            var version = kept != null ? kept.version : this.catalog.baseOf(car);
            var choices = kept != null ? kept.choices()
                : new __m["configuration/domain/PlayerCarFactory"]().standard(new __m["shared/PlayerCarId"]("car-0"), this.catalog.offerOf(version)).choices();
            /* a kept year that is only announced is shown as the base year of the model */
            if (!this.catalog.isAvailable(version)) {
                version = this.catalog.baseOf(car);
                choices = new __m["configuration/domain/PlayerCarFactory"]().adapted(kept.id, this.catalog.offerOf(version), choices).car.choices();
            }
            await this.models.prepare(this.catalog.offerOf(version), this.catalog.mountSheetOf(version));
            var plan = this.planner.plan(this.catalog.mountSheetOf(version), choices);
            var missing = plan.missingFiles;
            if (missing.length > 0)
                await this.files.bring(missing);
            for (var file of __values(missing))
                plan.markLoaded(file);
            this.put(car);
            this.standIn.ifUnavailable();
            this.stage.show(plan, this.cars.load(this.showrooms.load().displayed).choices());
            this.working = false;
            return "changed";
        }
        catch (error) {
            this.working = false;
            return "failed";
        }
        return "failed";
    }
    /** The same without the stage: before the first car is built. */
    put(car) {
        var kept = null;
        if (!this.offered(car) || this.shows(car))
            return;
        var kept = this.keptOf(car);
        if (kept != null)
            this.displaying.execute(kept.id);
        else
            this.adding.execute(this.catalog.baseOf(car));
    }
    offered(car) {
        var each = null;
        for (var each of __values(this.catalog.carIds)) {
            if (each.equals(car))
                return true;
        }
        return false;
    }
    shows(car) {
        return this.catalog.carOf(this.cars.load(this.showrooms.load().displayed).version).equals(car);
    }
    /** The newest car of this model that the garage keeps; null when there is none. */
    keptOf(car) {
        var found = null, id = null, each = null;
        var found = null;
        for (var id of __values(this.cars.ids())) {
            if (!this.garages.load().has(new __m["garage/domain/ItemId"](id.value)))
                continue;
            var each = this.cars.load(id);
            if (this.catalog.carOf(each.version).equals(car))
                found = each;
        }
        return found;
    }
}
ChangeCar.prototype.catalog = null;
ChangeCar.prototype.cars = null;
ChangeCar.prototype.garages = null;
ChangeCar.prototype.showrooms = null;
ChangeCar.prototype.adding = null;
ChangeCar.prototype.displaying = null;
ChangeCar.prototype.models = null;
ChangeCar.prototype.files = null;
ChangeCar.prototype.stage = null;
ChangeCar.prototype.standIn = null;
ChangeCar.prototype.working = false;
__m["app/ChangeCar"] = ChangeCar;
__registerClass("app.ChangeCar", ChangeCar);
})();
// app/ConfigureCar.hts
(() => {
/**
 * One method for each command of the panel, on the car on display. Each one loads the car, asks it, keeps
 * it, commits and publishes what happened; a save that fails changes nothing of this.
 */
class ConfigureCar {
    constructor(cars, showrooms, saving, events, dice) {
        __field(this, "cars", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        __field(this, "events", null);
        __field(this, "dice", null);
        this.cars = cars;
        this.showrooms = showrooms;
        this.saving = saving;
        this.events = events;
        this.dice = dice;
    }
    /** A colour the player picked. */
    paintWith(color, metallic) {
        var picked = null;
        var picked = __bm(this, "paintOn");
        this.change(function (car) { picked(car, color, metallic); });
    }
    /** The same on a car already loaded, for who keeps it without committing. */
    paintOn(car, color, metallic) {
        car.paintWith(new __m["configuration/domain/Paint"](color, metallic, true));
    }
    /** Solid or metallic; whether the colour was picked by the player stays as it was. */
    finishWith(metallic) {
        var finished = null;
        var finished = __bm(this, "finishOn");
        this.change(function (car) { finished(car, metallic); });
    }
    finishOn(car, metallic) {
        var choices = null;
        var choices = car.choices();
        car.paintWith(new __m["configuration/domain/Paint"](choices.paint, metallic, choices.paintChosen));
    }
    paintRims(color) {
        this.change(function (car) { car.paintRims(color); });
    }
    swapPart(part) {
        this.change(function (car) { car.swapPart(part); });
    }
    /** Fits the accessory, or takes it off when the car already carries it. */
    toggleAccessory(part) {
        this.change(function (car) {
            var each = null;
            for (var each of __values(car.choices().accessories)) {
                if (each.equals(part)) {
                    car.removeAccessory(part);
                    return;
                }
            }
            car.fitAccessory(part);
        });
    }
    adjustRideHeight(centimetres) {
        centimetres = ((centimetres) | 0);
        this.change(function (car) { car.adjustRideHeight(centimetres); });
    }
    tintWindows(percent) {
        percent = ((percent) | 0);
        this.change(function (car) { car.tintWindows(percent); });
    }
    toggleOpening(part) {
        this.change(function (car) { car.toggleOpening(part); });
    }
    adjustWheels(asked) {
        this.change(function (car) { car.adjustWheels(asked); });
    }
    toggleWhitewall() {
        this.change(function (car) { car.toggleWhitewall(); });
    }
    toggleLights() {
        this.change(function (car) { car.toggleLights(); });
    }
    restoreFactory() {
        this.change(function (car) { car.restoreFactory(); });
    }
    surprise() {
        var chance = null;
        var chance = this.dice;
        this.change(function (car) { car.surprise(chance); });
    }
    change(command) {
        var car = null;
        var car = this.cars.load(this.showrooms.load().displayed);
        command(car);
        this.cars.save(car);
        this.saving.commit();
        this.events.publish(car.pullEvents());
    }
}
ConfigureCar.prototype.cars = null;
ConfigureCar.prototype.showrooms = null;
ConfigureCar.prototype.saving = null;
ConfigureCar.prototype.events = null;
ConfigureCar.prototype.dice = null;
__m["app/ConfigureCar"] = ConfigureCar;
__registerClass("app.ConfigureCar", ConfigureCar);
})();
// app/ChangeEnvironment.hts
(() => {
/** Changes the environment of the showroom; no car changes. */
class ChangeEnvironment {
    constructor(showrooms, saving) {
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        this.showrooms = showrooms;
        this.saving = saving;
    }
    execute(environment) {
        var room = null;
        var room = this.showrooms.load();
        room.request(environment);
        this.showrooms.save(room);
        this.saving.commit();
    }
}
ChangeEnvironment.prototype.showrooms = null;
ChangeEnvironment.prototype.saving = null;
__m["app/ChangeEnvironment"] = ChangeEnvironment;
__registerClass("app.ChangeEnvironment", ChangeEnvironment);
})();
// app/ToggleTurntable.hts
(() => {
/** Turns the turntable of the showroom on or off. */
class ToggleTurntable {
    constructor(showrooms, saving) {
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        this.showrooms = showrooms;
        this.saving = saving;
    }
    /** Answers whether the car turns from now on. */
    execute() {
        var room = null;
        var room = this.showrooms.load();
        room.toggleTurntable();
        this.showrooms.save(room);
        this.saving.commit();
        return room.turntable;
    }
}
ToggleTurntable.prototype.showrooms = null;
ToggleTurntable.prototype.saving = null;
__m["app/ToggleTurntable"] = ToggleTurntable;
__registerClass("app.ToggleTurntable", ToggleTurntable);
})();
// app/ViewCar.hts
(() => {
/**
 * The car on display and the showroom as the screen reads them: plain values, a new object each time. It
 * remembers the order in which the screen met the accessories and the openings.
 */
class ViewCar {
    constructor(cars, showrooms, saving, catalogue) {
        __field(this, "cars", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        __field(this, "catalogue", null);
        __field(this, "fittedOrder", []);
        __field(this, "openOrder", []);
        this.cars = cars;
        this.showrooms = showrooms;
        this.saving = saving;
        this.catalogue = catalogue;
    }
    /** Whether what the player does is being kept. */
    get savingStatus() {
        return this.saving.status;
    }
    /** The items of the displayed car, as the assembly reads them. */
    choices() {
        return this.cars.load(this.showrooms.load().displayed).choices();
    }
    execute() {
        var room = null, car = null;
        var room = this.showrooms.load();
        var car = this.choices();
        return { paint: car.paint.rgb, metallic: car.metallic, rim: car.rim.rgb, wheels: car.wheels.value,
            rimSize: car.rimSize, profile: car.profile, tyreWidth: car.tyreWidth, offset: car.offset,
            camber: car.camber, whitewall: car.whitewall, bumper: car.bumper.value, height: car.height,
            tint: car.tint, lights: car.lights, showroom: room.turntable, environment: room.requested.value,
            accessories: this.fitted(car), open: this.opened(car) };
    }
    /** The accessory is about to be switched: it and what it brings go to the end of the order. */
    expectAccessory(id) {
        var brought = null, item = null, each = null;
        var brought = [id];
        for (var item of __values(this.catalogue)) {
            if (__am(item, "id") == id)
                brought = brought.concat(__am(item, "requires"));
        }
        for (var each of __values(brought))
            this.remember(each);
    }
    expectOpening(name) {
        if (this.openOrder.indexOf(name) < 0)
            this.openOrder.push(name);
    }
    /** The car went back to the factory: the order starts again. */
    forget() {
        this.fittedOrder = [];
        this.openOrder = [];
    }
    remember(id) {
        if (this.fittedOrder.indexOf(id) < 0)
            this.fittedOrder.push(id);
    }
    fitted(car) {
        var on = null, part = null, name = null, listed = null, id = null;
        var on = {};
        for (var part of __values(car.accessories))
            on[part.value] = true;
        for (var name of __keys(on))
            this.expectAccessory(name);
        this.fittedOrder = this.fittedOrder.filter(function (id, ...rest) { return Boolean(on[id]); });
        var listed = {};
        for (var id of __values(this.fittedOrder))
            listed[id] = true;
        return listed;
    }
    opened(car) {
        var up = null, door = null, listed = null, seen = null;
        var up = {};
        for (var door of __values(car.open)) {
            up[door.value] = true;
            this.expectOpening(door.value); // one saved open was never asked for in this session
        }
        var listed = {};
        for (var seen of __values(this.openOrder))
            listed[seen] = Boolean(up[seen]);
        return listed;
    }
}
ViewCar.prototype.cars = null;
ViewCar.prototype.showrooms = null;
ViewCar.prototype.saving = null;
ViewCar.prototype.catalogue = null;
__m["app/ViewCar"] = ViewCar;
__registerClass("app.ViewCar", ViewCar);
})();
// app/RehearseCar.hts
(() => {
/**
 * Puts several items on the car on display and on the showroom without committing: what the tools use to
 * try a configuration on the screen.
 */
class RehearseCar {
    constructor(cars, showrooms, configuring) {
        __field(this, "cars", null);
        __field(this, "showrooms", null);
        __field(this, "configuring", null);
        this.cars = cars;
        this.showrooms = showrooms;
        this.configuring = configuring;
    }
    execute(changes) {
        var room = null, car = null, wheels = null, key = null, current = null, pick = null;
        var room = this.showrooms.load();
        var car = this.cars.load(room.displayed);
        var wheels = {};
        for (var key of __keys(changes)) {
            var next = changes[key];
            if (key in { rimSize: 0, profile: 0, tyreWidth: 0, offset: 0, camber: 0 })
                wheels[key] = next;
            else if (key == "wheels" || key == "bumper")
                car.swapPart(new __m["shared/PartId"](next));
            else if (key == "paint")
                this.configuring.paintOn(car, new __m["shared/Color"](next), car.choices().metallic);
            else if (key == "metallic")
                this.configuring.finishOn(car, next);
            else if (key == "rim")
                car.paintRims(new __m["shared/Color"](next));
            else if (key == "tint")
                car.tintWindows(next);
            else if (key == "height")
                car.adjustRideHeight(next);
            else if (key == "lights") {
                if (car.choices().lights != next)
                    car.toggleLights();
            }
            else if (key == "whitewall") {
                if (car.choices().whitewall != next)
                    car.toggleWhitewall();
            }
            else if (key == "showroom") {
                if (room.turntable != next)
                    room.toggleTurntable();
            }
            else if (key == "environment")
                room.request(new __m["shared/EnvironmentId"](next));
            else
                throw new Error("unknown item: " + key);
        }
        var current = car.choices();
        var pick = function (name) { return ((name in wheels ? wheels[name] : current[name]) | 0); };
        car.adjustWheels(new __m["catalog/published/WheelSettings"](pick("rimSize"), pick("profile"), pick("tyreWidth"), pick("offset"), pick("camber")));
        this.cars.save(car);
        this.showrooms.save(room);
    }
}
RehearseCar.prototype.cars = null;
RehearseCar.prototype.showrooms = null;
RehearseCar.prototype.configuring = null;
__m["app/RehearseCar"] = RehearseCar;
__registerClass("app.RehearseCar", RehearseCar);
})();
// app/StandInYear.hts
(() => {
/**
 * The year of the car on display cannot be shown: the base year of its model goes on display, with the
 * same choices, only in memory. Nothing is written from now on, so the saved year is kept as it was.
 */
class StandInYear {
    constructor(catalog, cars, showrooms, saving) {
        __field(this, "catalog", null);
        __field(this, "cars", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        this.catalog = catalog;
        this.cars = cars;
        this.showrooms = showrooms;
        this.saving = saving;
    }
    /** False: the car already is of the base year, and nothing was done. */
    execute(reason) {
        var out = null, shown = null, base = null;
        var out = this.showrooms.load().displayed;
        var shown = this.cars.load(out).version;
        var base = this.catalog.baseOf(this.catalog.carOf(shown));
        if (shown.equals(base))
            return false;
        this.saving.stop(reason);
        this.cars.save(new __m["configuration/domain/PlayerCarFactory"]().adapted(out, this.catalog.offerOf(base), this.cars.load(out).choices()).car);
        return true;
    }
    /** The saved year of the car on display is only announced: the base year stands in for it. */
    ifUnavailable() {
        var shown = null;
        var shown = this.cars.load(this.showrooms.load().displayed).version;
        if (!this.catalog.isAvailable(shown))
            this.execute(__m["app/SavingStatus"].YEAR_SOON);
    }
}
StandInYear.prototype.catalog = null;
StandInYear.prototype.cars = null;
StandInYear.prototype.showrooms = null;
StandInYear.prototype.saving = null;
__m["app/StandInYear"] = StandInYear;
__registerClass("app.StandInYear", StandInYear);
})();
// app/EventPublisher.hts
(() => {
/** Tells whoever asked to know what happened in the domain. */
class EventPublisher {
    constructor() {
        __field(this, "listeners", []);
    }
    /** `listener` receives each IDomainEvent published from now on. */
    listen(listener) {
        this.listeners.push(listener);
    }
    publish(events) {
        var event = null, listener = null;
        for (var event of __values(events)) {
            for (var listener of __values(this.listeners))
                listener(event);
        }
    }
}
__m["app/EventPublisher"] = EventPublisher;
__registerClass("app.EventPublisher", EventPublisher);
})();
// app/ModelNames.hts
(() => {
/** The name of the model of a version, without its year. They are told at birth: the base one, and the others. */
class ModelNames {
    /** `others` names, by version id, the versions of another model; an unknown version is of the base one. */
    constructor(base, others = null) {
        __field(this, "model", null);
        __field(this, "named", null);
        this.model = base;
        this.named = others != null ? others : {};
        Object.freeze(this);
    }
    of(version) {
        return version.value in this.named ? this.named[version.value] : this.model;
    }
}
ModelNames.prototype.model = null;
ModelNames.prototype.named = null;
__m["app/ModelNames"] = ModelNames;
__registerClass("app.ModelNames", ModelNames);
})();
// app/OpenGame.hts
(() => {
/**
 * Opening the game (design 2.10, b): the first line that fits decides. The game never erases nor writes
 * over work of the player because a read or a write failed: in doubt, it does not write.
 */
class OpenGame {
    static OWNER = "Player";
    /** `legacy` answers what SetupMigration.read does: the save from before the garage, or null. */
    constructor(cars, garages, showrooms, saving, offers, factory, labels, environments, legacy, slots) {
        __field(this, "cars", null);
        __field(this, "garages", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        __field(this, "offers", null);
        __field(this, "factory", null);
        __field(this, "labels", null);
        __field(this, "environments", null);
        __field(this, "legacy", null);
        __field(this, "slots", 0);
        slots = ((slots) | 0);
        this.cars = cars;
        this.garages = garages;
        this.showrooms = showrooms;
        this.saving = saving;
        this.offers = offers;
        this.factory = factory;
        this.labels = labels;
        this.environments = environments;
        this.legacy = legacy;
        this.slots = ((slots) | 0);
    }
    execute() {
        if (!new __m["app/OpeningCheck"](this.cars, this.garages, this.showrooms).execute())
            this.openInMemory();
        else if (this.cars.ids().length == 0)
            this.openFirstTime();
        else
            this.repair();
    }
    /**
     * What an interrupted save left behind (lines 3 to 5 of the table). A garage that is missing, empty or
     * citing a car that is not there is rebuilt from the cars; the showroom shows a kept car (X1); and only
     * then, and only when the garage was whole, a car with no slot is taken out.
     */
    repair() {
        var garage = null, rebuilding = false, leftovers = null, changed = false, room = null, leftover = null;
        var garage = this.garages.load();
        var rebuilding = garage == null || !this.whole(garage);
        if (rebuilding && this.cars.ids().length > this.slots) {
            this.openInMemory(); // they do not all fit: choosing which to drop is not for the game to do
            return;
        }
        if (rebuilding) {
            if (garage == null)
                garage = new __m["garage/domain/Garage"](this.slots);
            new __m["app/GarageRebuild"](this.cars, this.labels).fill(garage, this.cars.ids());
            this.garages.save(garage);
        }
        var leftovers = this.withoutSlot(garage);
        var changed = rebuilding || leftovers.length > 0;
        var room = this.showrooms.load();
        if (room == null || !garage.has(new __m["garage/domain/ItemId"](room.displayed.value))) {
            this.show(this.newestKept(garage), this.legacy());
            changed = true;
        }
        for (var leftover of __values(leftovers))
            this.cars.remove(leftover);
        if (changed)
            this.saving.commit();
    }
    /** It keeps something, and everything it keeps is a saved car (X2): it can be trusted. */
    whole(garage) {
        var found = 0, id = null;
        var found = ((0) | 0);
        for (var id of __values(this.cars.ids())) {
            if (garage.has(new __m["garage/domain/ItemId"](id.value)))
                (found = ((found + 1) | 0));
        }
        return found > 0 && found == garage.items().length;
    }
    withoutSlot(garage) {
        var found = null, id = null;
        var found = [];
        for (var id of __values(this.cars.ids())) {
            if (!garage.has(new __m["garage/domain/ItemId"](id.value)))
                found.push(id);
        }
        return found;
    }
    /** The kept car created last: in a trade cut short it is the one the player asked for. */
    newestKept(garage) {
        var newest = null, id = null;
        var newest = null;
        for (var id of __values(this.cars.ids())) {
            if (garage.has(new __m["garage/domain/ItemId"](id.value)))
                newest = id;
        }
        return newest;
    }
    /** Something saved cannot be trusted: the game plays with the standard car and writes nothing. */
    openInMemory() {
        this.saving.stop(__m["app/SavingStatus"].UNREADABLE);
        this.place(this.standard(), null);
    }
    openFirstTime() {
        var old = null, car = null;
        var old = this.legacy();
        var car = old != null
            ? this.factory.restored(this.cars.nextId(), this.offers.offerOf(this.offers.baseOf(this.offers.standardCar)), __am(old, "car")) : this.standard();
        this.place(car, old);
        this.saving.commit();
    }
    standard() {
        return this.factory.standard(this.cars.nextId(), this.offers.offerOf(this.offers.baseOf(this.offers.standardCar)));
    }
    /** Keeps the only car in the first slot and puts it on display. */
    place(car, old) {
        var garage = null;
        this.cars.save(car);
        var garage = new __m["garage/domain/Garage"](this.slots);
        garage.store(new __m["garage/domain/ItemId"](car.id.value), this.labels.of(car.version, garage));
        this.garages.save(garage);
        this.show(car.id, old);
    }
    /** A showroom that can be read keeps its owner, environment and turntable; only the car changes. */
    show(car, old) {
        var room = null, place = null;
        var room = this.showrooms.load();
        if (room == null) {
            var place = old != null && __am(old, "environment") != null
                ? new __m["shared/EnvironmentId"](__am(old, "environment")) : this.environments.standard;
            room = new __m["scene/domain/Showroom"](new __m["scene/domain/OwnerName"](OpenGame.OWNER), car, this.environments, place, old != null && old.turntable);
        }
        else
            room.display(car);
        this.showrooms.save(room);
    }
}
OpenGame.prototype.cars = null;
OpenGame.prototype.garages = null;
OpenGame.prototype.showrooms = null;
OpenGame.prototype.saving = null;
OpenGame.prototype.offers = null;
OpenGame.prototype.factory = null;
OpenGame.prototype.labels = null;
OpenGame.prototype.environments = null;
OpenGame.prototype.legacy = null;
OpenGame.prototype.slots = 0;
__m["app/OpenGame"] = OpenGame;
__registerClass("app.OpenGame", OpenGame);
})();
// app/LabelProposal.hts
(() => {
/**
 * The label the game proposes for a car it is about to keep: the name of its model, numbered when the
 * garage already has it. The garage only says whether a label is free; making one up is done here.
 */
class LabelProposal {
    static LONGEST = ((24) | 0);
    constructor(names) {
        __field(this, "models", null);
        this.models = names;
        Object.freeze(this);
    }
    of(version, garage) {
        var name = null, proposed = null, number = 0;
        var name = this.models.of(version);
        var proposed = this.fitting(name, "");
        for (var number = ((2) | 0); !garage.isFree(proposed); (number = ((number + 1) | 0)))
            proposed = this.fitting(name, " (" + number + ")");
        return proposed;
    }
    /** The name is what gets cut: the number always stays. */
    fitting(name, number) {
        return new __m["garage/domain/Label"](name.substring(0, LabelProposal.LONGEST - number.length) + number);
    }
}
LabelProposal.prototype.models = null;
__m["app/LabelProposal"] = LabelProposal;
__registerClass("app.LabelProposal", LabelProposal);
})();
// app/ReplaceCar.hts
(() => {
/**
 * Trades the car in a slot for another one, of another year or model (design 4.1). The car never changes
 * its version: the factory makes another one. Until its files arrive the old car is the only one there is,
 * and that is what keeps M6.
 */
class ReplaceCar {
    constructor(catalog, cars, factory, garages, showrooms, saving, planner, files, stage, events, models) {
        __field(this, "catalog", null);
        __field(this, "cars", null);
        __field(this, "factory", null);
        __field(this, "garages", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        __field(this, "planner", null);
        __field(this, "files", null);
        __field(this, "stage", null);
        __field(this, "events", null);
        __field(this, "models", null);
        __field(this, "labels", null);
        __field(this, "asked", ((0) | 0));
        this.catalog = catalog;
        this.cars = cars;
        this.factory = factory;
        this.garages = garages;
        this.showrooms = showrooms;
        this.saving = saving;
        this.planner = planner;
        this.files = files;
        this.stage = stage;
        this.events = events;
        this.models = models;
        this.labels = new __m["app/LabelProposal"](models);
    }
    /** What the trade would lose: it fetches, mounts and saves nothing. */
    preview(out, version) {
        return new __m["configuration/domain/ChoiceAdjustment"](this.catalog.offerOf(version), this.cars.load(out).choices()).leftOut;
    }
    /**
     * `accepted`: the losses the player saw and accepted. Answers the ones not seen yet: empty, the car was traded;
     * with items, the player has to be asked. null: the files failed, another trade was asked for or the old car
     * was removed. Only the empty answer means that anything changed. The new car is made from the choices the old
     * one has when applied, not when asked: while the files load the player goes on changing it. A plan made stale
     * is thrown away, and what the new one lacks is fetched; from the last adaptation to the commit nothing waits.
     */
    async execute(out, version, accepted) {
        var turn = 0, id = null, fetched = null, old = null, made = null, incoming = null, plan = null, file = null, missing = null, unseen = null, told = null;
        var turn = (((this.asked = ((this.asked + 1) | 0))) | 0);
        var id = this.cars.nextId();
        var fetched = [];
        while (true) {
            var old = this.cars.load(out);
            if (old == null)
                return null; // the player took it out: there is nothing left to trade
            var made = this.factory.adapted(id, this.catalog.offerOf(version), old.choices());
            var incoming = made.car;
            var plan = this.planner.plan(this.catalog.mountSheetOf(version), incoming.choices());
            for (var file of __values(fetched))
                plan.markLoaded(file);
            var missing = plan.missingFiles;
            if (missing.length == 0)
                break;
            try {
                await this.files.bring(missing);
            }
            catch (error) {
                return null;
            }
            if (turn != this.asked)
                return null;
            fetched = fetched.concat(missing);
        }
        var unseen = this.notIn(accepted, made.leftOut);
        if (unseen.length > 0)
            return unseen;
        var told = this.trade(old, incoming);
        this.stage.show(plan, incoming.choices());
        this.saving.commit();
        this.events.publish(told);
        return [];
    }
    notIn(seen, lost) {
        var shown = null, each = null, unseen = null, loss = null;
        var shown = {};
        for (var each of __values(seen))
            shown[this.spelled(each)] = true;
        var unseen = [];
        for (var loss of __values(lost)) {
            if (!shown[this.spelled(loss)])
                unseen.push(loss);
        }
        return unseen;
    }
    /** The same loss is the same item, asked and applied. */
    spelled(loss) {
        return [loss.item, loss.asked, loss.applied].join("|");
    }
    /** The new car takes the slot of the old one and goes on display; answers what there is to announce. */
    trade(old, incoming) {
        var garage = null, item = null, room = null;
        this.cars.save(incoming);
        var garage = this.garages.load();
        var item = new __m["garage/domain/ItemId"](incoming.id.value);
        garage.replace(new __m["garage/domain/ItemId"](old.id.value), item);
        /* another model: a proposed label follows it; one the player chose stays, and the garage knows which */
        if (this.models.of(old.version) != this.models.of(incoming.version)) {
            garage.suggest(item, this.labels.of(incoming.version, garage));
        }
        this.garages.save(garage);
        var room = this.showrooms.load();
        room.display(incoming.id);
        this.showrooms.save(room);
        this.cars.remove(old.id); // it leaves the document at the purge, after nothing saved cites it
        return room.pullEvents();
    }
}
ReplaceCar.prototype.catalog = null;
ReplaceCar.prototype.cars = null;
ReplaceCar.prototype.factory = null;
ReplaceCar.prototype.garages = null;
ReplaceCar.prototype.showrooms = null;
ReplaceCar.prototype.saving = null;
ReplaceCar.prototype.planner = null;
ReplaceCar.prototype.files = null;
ReplaceCar.prototype.stage = null;
ReplaceCar.prototype.events = null;
ReplaceCar.prototype.models = null;
ReplaceCar.prototype.labels = null;
ReplaceCar.prototype.asked = ((0) | 0);
__m["app/ReplaceCar"] = ReplaceCar;
__registerClass("app.ReplaceCar", ReplaceCar);
})();
// app/AddCar.hts
(() => {
/** Puts a car in a new slot, and on display. */
class AddCar {
    constructor(cars, factory, offers, garages, showrooms, saving, labels, events) {
        __field(this, "cars", null);
        __field(this, "factory", null);
        __field(this, "offers", null);
        __field(this, "garages", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        __field(this, "labels", null);
        __field(this, "events", null);
        this.cars = cars;
        this.factory = factory;
        this.offers = offers;
        this.garages = garages;
        this.showrooms = showrooms;
        this.saving = saving;
        this.labels = labels;
        this.events = events;
    }
    /** A full garage refuses with DomainError("G3"), before anything is kept or written. */
    execute(version) {
        var garage = null, car = null, room = null;
        var garage = this.garages.load();
        var car = this.factory.standard(this.cars.nextId(), this.offers.offerOf(version));
        garage.store(new __m["garage/domain/ItemId"](car.id.value), this.labels.of(version, garage));
        this.cars.save(car);
        this.garages.save(garage);
        var room = this.showrooms.load();
        room.display(car.id);
        this.showrooms.save(room);
        this.saving.commit();
        this.events.publish(room.pullEvents());
        return car.id;
    }
}
AddCar.prototype.cars = null;
AddCar.prototype.factory = null;
AddCar.prototype.offers = null;
AddCar.prototype.garages = null;
AddCar.prototype.showrooms = null;
AddCar.prototype.saving = null;
AddCar.prototype.labels = null;
AddCar.prototype.events = null;
__m["app/AddCar"] = AddCar;
__registerClass("app.AddCar", AddCar);
})();
// app/DisplayCar.hts
(() => {
/** Shows another of the kept cars. */
class DisplayCar {
    constructor(garages, showrooms, saving, events) {
        __field(this, "garages", null);
        __field(this, "showrooms", null);
        __field(this, "saving", null);
        __field(this, "events", null);
        this.garages = garages;
        this.showrooms = showrooms;
        this.saving = saving;
        this.events = events;
    }
    /** A car that is not kept is refused with DomainError("X1"). */
    execute(car) {
        var room = null;
        if (!this.garages.load().has(new __m["garage/domain/ItemId"](car.value))) {
            throw new __m["shared/DomainError"]("X1", car.value + " is not in the garage");
        }
        var room = this.showrooms.load();
        room.display(car);
        this.showrooms.save(room);
        this.saving.commit();
        this.events.publish(room.pullEvents());
    }
}
DisplayCar.prototype.garages = null;
DisplayCar.prototype.showrooms = null;
DisplayCar.prototype.saving = null;
DisplayCar.prototype.events = null;
__m["app/DisplayCar"] = DisplayCar;
__registerClass("app.DisplayCar", DisplayCar);
})();
// app/TakePicture.hts
(() => {
/** Takes a picture of what is on screen; nothing is saved. */
class TakePicture {
    constructor(source) {
        __field(this, "source", null);
        this.source = source;
    }
    execute(fileName) {
        return __m["capture/domain/Picture"].taken(this.source, fileName);
    }
}
TakePicture.prototype.source = null;
__m["app/TakePicture"] = TakePicture;
__registerClass("app.TakePicture", TakePicture);
})();
// app/SavingStatus.hts
(() => {
/** How the saving of the session is going. */
class SavingStatus {
    static SAVED = new SavingStatus("SAVED");
    static RETRYING = new SavingStatus("RETRYING");
    static UNREADABLE = new SavingStatus("UNREADABLE");
    static OTHER_TAB = new SavingStatus("OTHER_TAB");
    static YEAR_MISSING = new SavingStatus("YEAR_MISSING");
    static YEAR_SOON = new SavingStatus("YEAR_SOON");
    constructor(name) {
        __field(this, "called", null);
        this.called = name;
        Object.freeze(this);
    }
    get name() {
        return this.called;
    }
}
SavingStatus.prototype.called = null;
__m["app/SavingStatus"] = SavingStatus;
__registerClass("app.SavingStatus", SavingStatus);
})();
// shared/PartId.hts
(() => {
/** The name that identifies a part of the car: a value, compared by what it says. */
class PartId {
    constructor(value) {
        __field(this, "name", null);
        this.name = value;
        Object.freeze(this);
    }
    get value() {
        return this.name;
    }
    equals(other) {
        return other != null && other.value == this.name;
    }
}
PartId.prototype.name = null;
__m["shared/PartId"] = PartId;
__registerClass("shared.PartId", PartId);
})();
// ui/PartLabel.hts
(() => {
/** The short line over the view; it goes away after a while, and the highlight of a part with it. */
class PartLabel {
    /** frames the line stays */
    static FRAMES = ((150) | 0);
    constructor(assembly) {
        __field(this, "assembly", null);
        __field(this, "panel", null);
        __field(this, "left", 0);
        this.assembly = assembly;
    }
    writeOn(panel) {
        this.panel = panel;
    }
    get showing() {
        return this.left > 0;
    }
    /** "" takes the line away. */
    say(message) {
        this.left = ((message ? PartLabel.FRAMES : 0) | 0);
        if (this.panel)
            this.panel.showPart(message);
    }
    tick() {
        if (this.left > 0 && (this.left = ((this.left - 1) | 0)) == 0) {
            this.assembly.stage.clearHighlight();
            if (this.panel)
                this.panel.showPart("");
        }
    }
}
PartLabel.prototype.assembly = null;
PartLabel.prototype.panel = null;
PartLabel.prototype.left = 0;
__m["ui/PartLabel"] = PartLabel;
__registerClass("ui.PartLabel", PartLabel);
})();
// ui/AccessoryDownloads.hts
(() => {
/** The switch of an accessory: its file is downloaded the first time the accessory is fitted. */
class AccessoryDownloads {
    constructor(assembly, names, label, changed) {
        __field(this, "assembly", null);
        __field(this, "names", null);
        __field(this, "label", null);
        __field(this, "changed", null);
        __field(this, "game", null);
        __field(this, "catalogue", null);
        __field(this, "panel", null);
        __field(this, "requested", {});
        __field(this, "car", ((0) | 0));
        this.assembly = assembly;
        this.names = names;
        this.label = label;
        this.changed = changed;
    }
    connect(game, catalogue, panel) {
        this.game = game;
        this.catalogue = catalogue;
        this.panel = panel;
    }
    toggle(id) {
        if (!this.listed(id))
            return;
        this.game.view.expectAccessory(id);
        this.game.configure.toggleAccessory(new __m["shared/PartId"](id));
        this.changed();
    }
    /** Another car is on the stage, already wearing these accessories. */
    traded(mounted) {
        var id = null, item = null;
        (this.car = ((this.car + 1) | 0));
        this.requested = {};
        for (var id of __values(mounted))
            this.requested[id.value] = true;
        for (var item of __values(this.catalogue)) {
            if (this.panel)
                this.panel.loading(__am(item, "id"), false);
        }
    }
    /** Asks for the file of each fitted accessory that was not asked for yet. */
    fetch(fitted) {
        var id = null;
        for (var id of __keys(fitted)) {
            if (!this.requested[id])
                this.bring(this.listed(id));
        }
    }
    listed(id) {
        var item = null;
        for (var item of __values(this.catalogue)) {
            if (__am(item, "id") == id)
                return item;
        }
        return null;
    }
    bring(item) {
        var id = null, asked = 0;
        ;
        var __self = this;
        var id = new __m["shared/PartId"](__am(item, "id"));
        this.requested[__dkey(this.requested, __am(item, "id"))] = true;
        if (this.panel)
            this.panel.loading(__am(item, "id"), true);
        var asked = ((this.car) | 0);
        this.assembly.bring(id).then(function () {
            if (asked != __self.car)
                return;
            // the points are read again, for the bumper on the car, each time it is shown
            __self.assembly.mount(id, __self.game.view.choices().bumper);
            __self.names.add(__am(item, "id"), __am(item, "label"));
            if (__self.panel)
                __self.panel.loading(__am(item, "id"), false);
            __self.changed();
        }, function (error) {
            if (asked != __self.car)
                return;
            // forget the request so the switch can try again
            delete __self.requested[__dkey(__self.requested, __am(item, "id"))];
            if (__self.panel)
                __self.panel.loading(__am(item, "id"), false);
            if (__self.game.view.execute().accessories[item.id])
                __self.game.configure.toggleAccessory(id);
            __self.changed();
            __self.label.say("Couldn't load " + item.label.toLowerCase() + ". Try again.");
        });
    }
}
AccessoryDownloads.prototype.assembly = null;
AccessoryDownloads.prototype.names = null;
AccessoryDownloads.prototype.label = null;
AccessoryDownloads.prototype.changed = null;
AccessoryDownloads.prototype.game = null;
AccessoryDownloads.prototype.catalogue = null;
AccessoryDownloads.prototype.panel = null;
AccessoryDownloads.prototype.car = ((0) | 0);
__m["ui/AccessoryDownloads"] = AccessoryDownloads;
__registerClass("ui.AccessoryDownloads", AccessoryDownloads);
})();
// ui/Panel.hts
(() => {
class Panel extends HtmlSprite {
    static RIMS = [0xdcd8c6, 0xf4f4f4, 0x1b1c1f, 0xc9a227, 0xb3151c, 0x7f8790];
    static WHEEL_FIELDS = ["rimSize", "profile", "tyreWidth", "offset", "camber"];
    constructor() {
        super();
        __field(this, "cars", null);
        __field(this, "yearSection", null);
        __field(this, "years", null);
        __field(this, "environments", null);
        __field(this, "capture", null);
        __field(this, "paints", null);
        __field(this, "paintPicker", null);
        __field(this, "finish", null);
        __field(this, "rims", null);
        __field(this, "wheels", null);
        __field(this, "bumpers", null);
        __field(this, "tyres", null);
        __field(this, "accessories", null);
        __field(this, "rimSize", null);
        __field(this, "profile", null);
        __field(this, "tyreWidth", null);
        __field(this, "offset", null);
        __field(this, "camber", null);
        __field(this, "rideHeight", null);
        __field(this, "tint", null);
        __field(this, "toggles", null);
        __field(this, "openings", null);
        __field(this, "randomize", null);
        __field(this, "reset", null);
        __field(this, "partName", null);
        __field(this, "notice", null);
        __field(this, "noticeText", null);
        __field(this, "reload", null);
        __field(this, "game", null);
        __field(this, "accessoryList", null);
        __field(this, "screen", null);
        this.addEventListener(Event.ADDED_TO_STAGE, __bm(this, "onAdded"));
    }
    onAdded(e) {
        var group = null, slider = null;
        this.swatches(this.rims, Panel.RIMS);
        for (var group of __values([this.cars, this.years, this.environments, this.paints, this.finish, this.rims, this.wheels, this.tyres, this.bumpers, this.accessories, this.toggles, this.openings])) {
            group.addEventListener(MouseEvent.CLICK, __bm(this, "onChoice"));
        }
        this.paintPicker.addEventListener("input", __bm(this, "onSlide"));
        for (var slider of __values(this.fitmentSliders().concat([this.rideHeight, this.tint]))) {
            slider.addEventListener("input", __bm(this, "onSlide"));
        }
        this.capture.addEventListener(MouseEvent.CLICK, __bm(this, "onCapture"));
        this.randomize.addEventListener(MouseEvent.CLICK, __bm(this, "onRandomize"));
        this.reset.addEventListener(MouseEvent.CLICK, __bm(this, "onReset"));
        this.reload.addEventListener(MouseEvent.CLICK, __bm(this, "onReload"));
        if (this.screen)
            this.screen.changed();
    }
    /** The game is open: from now on the controls give commands. `accessories`: id and label of each one. */
    connect(game, accessories, screen) {
        var offer = null, shades = null, shade = null;
        this.game = game;
        this.accessoryList = accessories;
        this.screen = screen;
        var offer = game.offer;
        this.limits();
        var shades = [];
        for (var shade of __values(offer.palette.colors))
            shades.push(shade.rgb);
        this.swatches(this.paints, shades);
    }
    /** The ends of the sliders are those of the car on display. */
    limits() {
        var offer = null, field = null;
        var offer = this.game.offer;
        for (var field of __values(Panel.WHEEL_FIELDS)) {
            this.limit(this.sliderOf(field), offer.wheelLimits[field].minimum, offer.wheelLimits[field].maximum);
        }
        this.limit(this.rideHeight, offer.height.minimum, offer.height.maximum);
        this.limit(this.tint, offer.tint.minimum, offer.tint.maximum);
    }
    limit(slider, minimum, maximum) {
        minimum = ((minimum) | 0);
        maximum = ((maximum) | 0);
        slider.setAttribute("min", String(minimum));
        slider.setAttribute("max", String(maximum));
    }
    sliderOf(field) {
        return this.fitmentSliders()[Panel.WHEEL_FIELDS.indexOf(field)];
    }
    /** One button per year of the car, a row for each line, only when there is more than one (R4.1.5). */
    listYears() {
        var found = null, item = null, year = null;
        var found = this.game.years;
        this.yearSection.toggleClass("on", found.length > 1);
        // only a car with several years gets buttons; another car just hides them
        if (found.length > 1 && !Html.all("#years button").length)
            this.buildYears(found);
        for (var item of __values(Html.all("#years button"))) {
            for (var year of __values(found)) {
                if (__am(year, "id") != item.getAttribute("data-value"))
                    continue;
                item.toggleClass("on", __am(year, "chosen"));
                item.setAttribute("aria-pressed", String(__am(year, "chosen")));
            }
        }
    }
    buildYears(found) {
        var line = null, row = null, each = null, name = null, added = null, note = null;
        var line = null;
        var row;
        for (var each of __values(found)) {
            if (__am(each, "line") != line) {
                line = __am(each, "line");
                var name = __as(Html.create("span"), HtmlSprite);
                name.text = line;
                this.years.addChild(name);
                row = __as(Html.create("div"), HtmlSprite);
                this.years.addChild(row);
            }
            var added = __as(Html.create("button", { type: "button" }), HtmlButton);
            added.setAttribute("data-value", __am(each, "id"));
            added.text = __am(each, "label");
            if (each.soon) {
                added.setAttribute("disabled", "disabled");
                added.setAttribute("aria-disabled", "true");
                var note = __as(Html.create("span"), HtmlSprite);
                note.text = "Soon";
                added.addChild(note);
            }
            row.addChild(added);
        }
    }
    /** Marks the year that is loading and holds the others ("" for none). */
    loadingYear(id) {
        var item = null;
        for (var item of __values(Html.all("#years button"))) {
            item.toggleClass("busy", item.getAttribute("data-value") == id);
        }
        this.years.toggleClass("waiting", id != "");
    }
    /** Marks the model that is loading and holds the others ("" for none). */
    loadingCar(id) {
        var item = null;
        for (var item of __values(Html.all("#cars button"))) {
            item.toggleClass("busy", item.getAttribute("data-value") == id);
        }
        this.cars.toggleClass("waiting", id != "");
    }
    showPart(name) {
        this.partName.text = name;
    }
    /** One switch per catalogue entry, created once the catalogue is in. */
    listAccessories() {
        var item = null, button = null;
        if (Html.all("#accessories button").length)
            return;
        for (var item of __values(this.accessoryList)) {
            var button = __as(Html.create("button", { type: "button" }), HtmlButton);
            button.setAttribute("data-value", __am(item, "id"));
            button.text = __am(item, "label");
            this.accessories.addChild(button);
        }
    }
    loading(id, busy) {
        var item = null;
        for (var item of __values(Html.all("#accessories button"))) {
            if (item.getAttribute("data-value") == id)
                item.toggleClass("busy", busy);
        }
    }
    /** Marks the environment tile that is still downloading ("" for none). */
    busy(id) {
        var item = null;
        for (var item of __values(Html.all("#environments button"))) {
            item.toggleClass("busy", item.getAttribute("data-value") == id);
        }
    }
    /** Reflects the configuration in the controls. */
    sync(fitted) {
        var config = null, status = null, message = null, slider = null, key = null, accessory = null, on = false, item = null, fittedOn = false;
        if (!this.game)
            return;
        var config = this.game.view.execute();
        var status = this.game.view.savingStatus;
        this.removeClass("loading");
        var message = __m["ui/Notice"].messageFor(status);
        this.noticeText.text = message;
        this.notice.toggleClass("on", message != "");
        this.notice.toggleClass("stopped", __m["ui/Notice"].offersReload(status));
        this.paintPicker.value = this.hex(__am(config, "paint"));
        this.rideHeight.value = String(__am(config, "height"));
        for (var slider of __values(this.fitmentSliders())) {
            var key = slider.getAttribute("id");
            slider.value = String(config[key]);
            Html.all("#" + key + "Value")[0].text = this.fitmentLabel(config[key], key, __am(fitted, "limited"));
        }
        this.tint.value = String(__am(config, "tint"));
        this.limits();
        this.press(this.cars, this.game.carId);
        document.getElementById("carName").textContent = this.game.carName;
        this.listYears();
        this.press(this.environments, __am(config, "environment"));
        this.listAccessories();
        for (var accessory of __values(Html.all("#accessories button"))) {
            var on = Boolean(config.accessories[accessory.getAttribute("data-value")]);
            accessory.toggleClass("on", on);
            accessory.setAttribute("aria-pressed", String(on));
        }
        this.press(this.paints, String(__am(config, "paint")));
        this.press(this.rims, String(__am(config, "rim")));
        this.press(this.finish, config.metallic ? "metallic" : "solid");
        this.press(this.wheels, __am(config, "wheels"));
        this.press(this.bumpers, __am(config, "bumper"));
        var item;
        for (item of __values(Html.all("#toggles button"))) {
            item.toggleClass("on", config[item.getAttribute("data-value")]);
        }
        for (item of __values(Html.all("#tyres button"))) {
            var fittedOn = config[item.getAttribute("data-value")];
            item.toggleClass("on", fittedOn);
            item.setAttribute("aria-pressed", String(fittedOn));
        }
        for (item of __values(Html.all("#openings button"))) {
            item.toggleClass("on", Boolean(config.open[item.getAttribute("data-value")]));
        }
    }
    press(group, value) {
        var item = null;
        for (var item of __values(Html.all("#" + group.getAttribute("id") + " button"))) {
            item.toggleClass("on", item.getAttribute("data-value") == value);
        }
    }
    swatches(group, colors) {
        var color = 0, button = null;
        for (var color of __values(colors)) {
            color = ((color) >>> 0);
            var button = __as(Html.create("button", { type: "button" }), HtmlButton);
            button.setAttribute("data-value", String(color));
            button.setAttribute("title", this.hex(color));
            button.setAttribute("style", "background:" + this.hex(color));
            group.addChild(button);
        }
    }
    hex(color) {
        color = ((color) >>> 0);
        return "#" + ("000000" + color.toString(16)).substr(-6);
    }
    onChoice(e) {
        var value = null, group = null;
        var value = (__as(e.target, HtmlObject)).getAttribute("data-value");
        if (!value || !this.screen || !this.screen.ready())
            return;
        var group = e.currentTarget;
        if (group == this.cars) {
            this.screen.car(value);
            return;
        }
        if (group == this.years) {
            this.screen.year(value);
            return;
        }
        if (group == this.accessories) {
            this.screen.accessory(value);
            return;
        }
        if (group == this.openings) {
            this.game.view.expectOpening(value);
            this.game.configure.toggleOpening(new __m["shared/PartId"](value));
        }
        else if (group == this.environments)
            this.game.environment.execute(new __m["shared/EnvironmentId"](value));
        else if (group == this.paints) {
            this.game.configure.paintWith(new __m["shared/Color"](uint(value)), this.game.view.execute().metallic);
        }
        else if (group == this.finish)
            this.game.configure.finishWith(value == "metallic");
        else if (group == this.rims)
            this.game.configure.paintRims(new __m["shared/Color"](uint(value)));
        else if (group == this.wheels || group == this.bumpers)
            this.game.configure.swapPart(new __m["shared/PartId"](value));
        else if (value == "lights")
            this.game.configure.toggleLights();
        else if (value == "whitewall")
            this.game.configure.toggleWhitewall();
        else
            this.game.turntable.execute();
        this.screen.changed();
    }
    onSlide(e) {
        var input = null, now = null;
        if (!this.screen || !this.screen.ready())
            return;
        var input = e.currentTarget;
        if (input == this.paintPicker) {
            this.game.configure.paintWith(new __m["shared/Color"](parseInt(this.paintPicker.value.substr(1), 16)), this.game.view.execute().metallic);
        }
        else if (input == this.rideHeight)
            this.game.configure.adjustRideHeight(int(this.rideHeight.value));
        else if (input == this.tint)
            this.game.configure.tintWindows(int(this.tint.value));
        else {
            var now = this.game.view.execute();
            now[__dkey(now, input.getAttribute("id"))] = int(__am(input, "value"));
            this.game.configure.adjustWheels(new __m["catalog/published/WheelSettings"](__am(now, "rimSize"), __am(now, "profile"), __am(now, "tyreWidth"), __am(now, "offset"), __am(now, "camber")));
        }
        this.screen.changed();
    }
    /** The chosen value and, when a rule holds it back, the one on the car. */
    fitmentLabel(chosen, field, limited) {
        var item = null;
        chosen = ((chosen) | 0);
        for (var item of __values(limited)) {
            if (__am(item, "field") == field)
                return Math.round(item.applied * 10) / 10 + " (asked " + chosen + ")";
        }
        return String(chosen);
    }
    fitmentSliders() {
        return [this.rimSize, this.profile, this.tyreWidth, this.offset, this.camber];
    }
    onReload(e) {
        location.reload();
    }
    onCapture(e) {
        if (this.screen)
            this.screen.capture();
    }
    onRandomize(e) {
        if (!this.screen || !this.screen.ready())
            return;
        this.game.configure.surprise();
        this.screen.changed();
    }
    onReset(e) {
        if (!this.screen || !this.screen.ready())
            return;
        this.game.configure.restoreFactory();
        if (this.game.view.execute().showroom)
            this.game.turntable.execute();
        this.game.environment.execute(new __m["shared/EnvironmentId"](__am(this.screen, "standardEnvironment")));
        this.game.view.forget();
        this.screen.restored();
    }
}
Panel.prototype.cars = null;
Panel.prototype.yearSection = null;
Panel.prototype.years = null;
Panel.prototype.environments = null;
Panel.prototype.capture = null;
Panel.prototype.paints = null;
Panel.prototype.paintPicker = null;
Panel.prototype.finish = null;
Panel.prototype.rims = null;
Panel.prototype.wheels = null;
Panel.prototype.bumpers = null;
Panel.prototype.tyres = null;
Panel.prototype.accessories = null;
Panel.prototype.rimSize = null;
Panel.prototype.profile = null;
Panel.prototype.tyreWidth = null;
Panel.prototype.offset = null;
Panel.prototype.camber = null;
Panel.prototype.rideHeight = null;
Panel.prototype.tint = null;
Panel.prototype.toggles = null;
Panel.prototype.openings = null;
Panel.prototype.randomize = null;
Panel.prototype.reset = null;
Panel.prototype.partName = null;
Panel.prototype.notice = null;
Panel.prototype.noticeText = null;
Panel.prototype.reload = null;
Panel.prototype.game = null;
Panel.prototype.accessoryList = null;
Panel.prototype.screen = null;
__m["ui/Panel"] = Panel;
__registerClass("ui.Panel", Panel);
})();
// catalog/published/Opening.hts
(() => {
/** A door or lid of a version: the node that turns, about which axis and how far. */
class Opening {
    constructor(node, role, axis, degrees, label) {
        __field(this, "turning", null);
        __field(this, "kind", null);
        __field(this, "about", null);
        __field(this, "angle", 0);
        __field(this, "title", null);
        degrees = ((degrees) | 0);
        this.turning = node;
        this.kind = role;
        this.about = axis;
        this.angle = ((degrees) | 0);
        this.title = label;
        Object.freeze(this);
    }
    get node() {
        return this.turning;
    }
    get role() {
        return this.kind;
    }
    get axis() {
        return this.about;
    }
    get degrees() {
        return ((this.angle) | 0);
    }
    get label() {
        return this.title;
    }
    equals(other) {
        return other != null && other.node == this.turning && other.role == this.kind && other.axis == this.about
            && other.degrees == this.angle && other.label == this.title;
    }
}
Opening.prototype.turning = null;
Opening.prototype.kind = null;
Opening.prototype.about = null;
Opening.prototype.angle = 0;
Opening.prototype.title = null;
__m["catalog/published/Opening"] = Opening;
__registerClass("catalog.published.Opening", Opening);
})();
// catalog/published/WheelSettings.hts
(() => {
/** The five wheel adjustments: inches, % of width, mm, mm and degrees. */
class WheelSettings {
    constructor(rimSize, profile, tyreWidth, offset, camber) {
        __field(this, "inches", 0);
        __field(this, "aspect", 0);
        __field(this, "width", 0);
        __field(this, "shift", 0);
        __field(this, "lean", 0);
        rimSize = ((rimSize) | 0);
        profile = ((profile) | 0);
        tyreWidth = ((tyreWidth) | 0);
        offset = ((offset) | 0);
        camber = ((camber) | 0);
        this.inches = ((rimSize) | 0);
        this.aspect = ((profile) | 0);
        this.width = ((tyreWidth) | 0);
        this.shift = ((offset) | 0);
        this.lean = ((camber) | 0);
        Object.freeze(this);
    }
    get rimSize() {
        return ((this.inches) | 0);
    }
    get profile() {
        return ((this.aspect) | 0);
    }
    get tyreWidth() {
        return ((this.width) | 0);
    }
    get offset() {
        return ((this.shift) | 0);
    }
    get camber() {
        return ((this.lean) | 0);
    }
    equals(other) {
        return other != null && other.rimSize == this.inches && other.profile == this.aspect && other.tyreWidth == this.width
            && other.offset == this.shift && other.camber == this.lean;
    }
}
WheelSettings.prototype.inches = 0;
WheelSettings.prototype.aspect = 0;
WheelSettings.prototype.width = 0;
WheelSettings.prototype.shift = 0;
WheelSettings.prototype.lean = 0;
__m["catalog/published/WheelSettings"] = WheelSettings;
__registerClass("catalog.published.WheelSettings", WheelSettings);
})();
// configuration/published/CarChoices.hts
(() => {
/** The items of a car of the player, as they are at one moment. */
class CarChoices {
    static FIELDS = ["paint", "metallic", "paintChosen", "rim", "wheels", "bumper",
        "height", "tint", "rimSize", "profile", "tyreWidth", "offset",
        "camber", "whitewall", "lights", "accessories", "open"];
    constructor(given) {
        __field(this, "values", {});
        var field = null;
        for (var field of __values(CarChoices.FIELDS)) {
            if (!(field in given))
                throw new Error("the choices of a car lack " + field);
            this.values[field] = given[field];
        }
        this.values.accessories = given.accessories.slice();
        this.values.open = given.open.slice();
        Object.freeze(this.values);
        Object.freeze(this);
    }
    get paint() {
        return __am(this.values, "paint");
    }
    get metallic() {
        return __am(this.values, "metallic");
    }
    get paintChosen() {
        return __am(this.values, "paintChosen");
    }
    get rim() {
        return __am(this.values, "rim");
    }
    get wheels() {
        return __am(this.values, "wheels");
    }
    get bumper() {
        return __am(this.values, "bumper");
    }
    get height() {
        return ((__am(this.values, "height")) | 0);
    }
    get tint() {
        return ((__am(this.values, "tint")) | 0);
    }
    get rimSize() {
        return ((__am(this.values, "rimSize")) | 0);
    }
    get profile() {
        return ((__am(this.values, "profile")) | 0);
    }
    get tyreWidth() {
        return ((__am(this.values, "tyreWidth")) | 0);
    }
    get offset() {
        return ((__am(this.values, "offset")) | 0);
    }
    get camber() {
        return ((__am(this.values, "camber")) | 0);
    }
    get whitewall() {
        return __am(this.values, "whitewall");
    }
    get lights() {
        return __am(this.values, "lights");
    }
    get accessories() {
        return this.values.accessories.slice();
    }
    get open() {
        return this.values.open.slice();
    }
    /** The same choices, with only what is named in `changes` replaced. */
    changing(changes) {
        var next = null, field = null;
        var next = {};
        for (var field of __values(CarChoices.FIELDS))
            next[field] = field in changes ? changes[field] : this.values[field];
        return new CarChoices(next);
    }
    equals(other) {
        if (other == null)
            return false;
        return other.paint.equals(this.paint) && other.rim.equals(this.rim) && other.wheels.equals(this.wheels)
            && other.bumper.equals(this.bumper) && this.sameValues(other) && this.listed(other.accessories) == this.listed(this.accessories)
            && this.listed(other.open) == this.listed(this.open);
    }
    sameValues(other) {
        return other.metallic == this.metallic && other.paintChosen == this.paintChosen && other.height == this.height
            && other.tint == this.tint && other.rimSize == this.rimSize && other.profile == this.profile
            && other.tyreWidth == this.tyreWidth && other.offset == this.offset && other.camber == this.camber
            && other.whitewall == this.whitewall && other.lights == this.lights;
    }
    /** The ids in a stable order: a set does not depend on the order it was filled in. */
    listed(ids) {
        var found = null, id = null;
        var found = [];
        for (var id of __values(ids))
            found.push(id.value);
        __sort(found);
        return found.join();
    }
}
__m["configuration/published/CarChoices"] = CarChoices;
__registerClass("configuration.published.CarChoices", CarChoices);
})();
// shared/DomainError.hts
(() => {
/** A rule of the domain was broken; `invariant` is its id in the design (C1, I8...). */
class DomainError extends Error {
    constructor(invariant, message) {
        super(message);
        __field(this, "broken", null);
        this.broken = invariant;
    }
    get invariant() {
        return this.broken;
    }
}
DomainError.prototype.broken = null;
__m["shared/DomainError"] = DomainError;
__registerClass("shared.DomainError", DomainError);
})();
// assembly/domain/AssembledCar.hts
(() => {
/**
 * The car put together, described without knowing anything about 3D. It is shown whole only when `ready`;
 * until then an accessory still loading is not on it.
 */
class AssembledCar {
    /** `wheels` and `rideHeight` are what the player asked: they stay, whatever gets applied. */
    constructor(parts, openings, wheels, rideHeight, whitewall) {
        __field(this, "mounted", null);
        __field(this, "loaded", {});
        __field(this, "doors", null);
        __field(this, "asked", null);
        __field(this, "lift", 0);
        __field(this, "banded", false);
        __field(this, "applied", null);
        rideHeight = ((rideHeight) | 0);
        this.mounted = parts.slice();
        this.doors = openings.slice();
        this.asked = wheels;
        this.lift = ((rideHeight) | 0);
        this.banded = whitewall;
        this.applied = new __m["assembly/domain/AppliedWheels"](wheels, []);
    }
    get openings() {
        return this.doors.slice();
    }
    /** The door or lid that turns with this node; null when the node opens nothing. */
    openingOf(node) {
        var door = null;
        for (var door of __values(this.doors)) {
            if (door.node == node)
                return new __m["shared/PartId"](door.node);
        }
        return null;
    }
    /** The wheel values on the car. */
    get wheels() {
        return this.applied;
    }
    /** What the rules held back, with what had been asked. */
    get held() {
        return this.applied.held;
    }
    /** Applies what the body allows of the asked wheels. */
    clearWheels(clearance) {
        this.applied = clearance.apply(this.asked, this.lift);
    }
    /** The wheel nodes whose tyres wear the white band. */
    get whitewallNodes() {
        var found = null, part = null, point = null;
        var found = [];
        if (!this.banded)
            return found;
        for (var part of __values(this.mounted)) {
            if (part.kind != __m["assembly/domain/MountedPart"].WHEELS)
                continue;
            for (var point of __values(part.points))
                found.push(point.node);
        }
        return found;
    }
    /** The files of the chosen parts that have not arrived. */
    get missingFiles() {
        var found = null, part = null;
        var found = [];
        for (var part of __values(this.mounted)) {
            if (!this.arrived(part))
                found.push(part.file);
        }
        return found;
    }
    markLoaded(file) {
        this.loaded["#" + file] = true;
    }
    get ready() {
        return this.missingFiles.length == 0;
    }
    /** Of each exclusive kind the chosen one; the accessories that arrived. */
    visibleParts() {
        var found = null, part = null;
        var found = [];
        for (var part of __values(this.mounted)) {
            if (part.kind != __m["assembly/domain/MountedPart"].ACCESSORY || this.arrived(part))
                found.push(part);
        }
        return found;
    }
    arrived(part) {
        return part.file == null || ("#" + part.file) in this.loaded;
    }
}
AssembledCar.prototype.mounted = null;
AssembledCar.prototype.doors = null;
AssembledCar.prototype.asked = null;
AssembledCar.prototype.lift = 0;
AssembledCar.prototype.banded = false;
AssembledCar.prototype.applied = null;
__m["assembly/domain/AssembledCar"] = AssembledCar;
__registerClass("assembly.domain.AssembledCar", AssembledCar);
})();
// assembly/domain/MountedPart.hts
(() => {
/** One part on the assembled car: an entity, the same one for as long as its id is. */
class MountedPart {
    static WHEELS = "wheels";
    static BUMPER = "bumper";
    static ACCESSORY = "accessory";
    constructor(id, kind, file, points) {
        __field(this, "identity", null);
        __field(this, "sort", null);
        __field(this, "source", null);
        __field(this, "fixed", null);
        this.identity = id;
        this.sort = kind;
        this.source = file;
        this.fixed = points.slice();
        Object.freeze(this);
    }
    get id() {
        return this.identity;
    }
    get kind() {
        return this.sort;
    }
    /** Null for the original parts, which come in the model of the version. */
    get file() {
        return this.source;
    }
    get points() {
        return this.fixed.slice();
    }
}
MountedPart.prototype.identity = null;
MountedPart.prototype.sort = null;
MountedPart.prototype.source = null;
MountedPart.prototype.fixed = null;
__m["assembly/domain/MountedPart"] = MountedPart;
__registerClass("assembly.domain.MountedPart", MountedPart);
})();
// assembly/published/IStandingCar.hts
(() => {
var IStandingCar = __interface("IStandingCar", []);
__m["assembly/published/IStandingCar"] = IStandingCar;
__registerClass("assembly.published.IStandingCar", IStandingCar);
})();
// catalog/published/WheelSize.hts
(() => {
/** A wheel as built: rim in inches, profile in % of the width, tyre width in mm. */
class WheelSize {
    constructor(rimSize, profile, tyreWidth) {
        __field(this, "inches", 0);
        __field(this, "aspect", 0);
        __field(this, "width", 0);
        rimSize = ((rimSize) | 0);
        profile = ((profile) | 0);
        tyreWidth = ((tyreWidth) | 0);
        this.inches = ((rimSize) | 0);
        this.aspect = ((profile) | 0);
        this.width = ((tyreWidth) | 0);
        Object.freeze(this);
    }
    get rimSize() {
        return ((this.inches) | 0);
    }
    get profile() {
        return ((this.aspect) | 0);
    }
    get tyreWidth() {
        return ((this.width) | 0);
    }
    /** Sidewall height of this size, relative to the tyre the mesh was modelled at. */
    sidewallRatio(modelled) {
        return this.sidewall() / modelled.sidewall();
    }
    /** Profile times width: a hundred times the height of the flank, in mm. */
    sidewall() {
        return this.aspect * this.width;
    }
    equals(other) {
        return other != null && other.rimSize == this.inches && other.profile == this.aspect && other.tyreWidth == this.width;
    }
}
WheelSize.prototype.inches = 0;
WheelSize.prototype.aspect = 0;
WheelSize.prototype.width = 0;
__m["catalog/published/WheelSize"] = WheelSize;
__registerClass("catalog.published.WheelSize", WheelSize);
})();
// assembly/infrastructure/GltfPartFiles.hts
(() => {
/** The GLB files of the parts; one that did not arrive can be asked for again. */
class GltfPartFiles {
    constructor() {
        __field(this, "arrived", {});
    }
    bring(files) {
        var all = null, file = null;
        var all = [];
        for (var file of __values(files)) {
            if (!(file in this.arrived))
                all.push(this.one(file));
        }
        return Promise.all(all).then(function (done) { });
    }
    /** The content of a file already brought; null for the others. */
    model(file) {
        return file in this.arrived ? this.arrived[file] : null;
    }
    one(file) {
        ;
        var __self = this;
        return new Promise(function (done, refused) {
            var loader = null, raw = null;
            var loader = new GLTFLoader();
            loader.addEventListener(Event.COMPLETE, function (e) {
                __self.arrived[file] = loader.content;
                done(loader.content);
            });
            loader.addEventListener(IOErrorEvent.IO_ERROR, function (e) {
                refused(e);
            });
            var raw = new URLLoader();
            raw.dataFormat = URLLoaderDataFormat.BINARY;
            raw.addEventListener(Event.COMPLETE, function (e) {
                loader.loadBytes(__m["assembly/infrastructure/GlbExtensions"].accepted(raw.data));
            });
            raw.addEventListener(IOErrorEvent.IO_ERROR, function (e) {
                refused(e);
            });
            raw.load(new URLRequest(file));
        });
    }
}
__implements(GltfPartFiles, [__m["assembly/domain/IPartFiles"]]);
__m["assembly/infrastructure/GltfPartFiles"] = GltfPartFiles;
__registerClass("assembly.infrastructure.GltfPartFiles", GltfPartFiles);
})();
// assembly/infrastructure/CarMaterials.hts
(() => {
/** The materials of the car, one for each role a surface may have. */
class CarMaterials {
    constructor(environment) {
        __field(this, "paint", null);
        __field(this, "rim", null);
        __field(this, "glass", null);
        __field(this, "chrome", null);
        __field(this, "headLens", null);
        __field(this, "tailLens", null);
        __field(this, "amberLens", null);
        __field(this, "byRole", {});
        __field(this, "painting", new __m["assembly/domain/PaintRule"]());
        __field(this, "band", null);
        this.paint = new CarPaintMaterial(0x1f6fa8);
        this.paint.environmentMap = environment;
        this.paint.fresnel = 0.09;
        this.paint.reflectivity = 0.95;
        this.paint.doubleSided = true;
        this.rim = new CarPaintMaterial(0xdcd8c6);
        this.rim.environmentMap = environment;
        this.rim.doubleSided = true;
        this.glass = new GlassMaterial();
        this.glass.environmentMap = environment;
        this.glass.fresnel = 0.1;
        this.chrome = new ChromeMaterial(0xe6e9ee);
        this.chrome.environmentMap = environment;
        this.chrome.doubleSided = true;
        this.headLens = this.lens(0xcfd6d8);
        this.tailLens = this.lens(0xa5100d);
        this.amberLens = this.lens(0xe0780c);
        this.byRole["paint"] = this.paint;
        this.byRole["rim_paint"] = this.rim;
        this.byRole["glass"] = this.glass;
        this.byRole["chrome"] = this.chrome;
        this.byRole["light_clear"] = this.lens(0xc9d0d2);
        this.byRole["light_red"] = this.tailLens;
        this.byRole["light_amber"] = this.amberLens;
        this.byRole["rubber"] = this.matte(0x18181a, 0.12);
        this.band = this.matte(0xe8e4d8, 0.12);
        this.byRole["underbody"] = this.matte(0x101012, 0.03);
        this.byRole["interior_plastic"] = this.matte(0x2b2826, 0.15);
        this.byRole["interior_fabric"] = this.matte(0x9a6a45, 0.03);
    }
    /** The rubber of the white band of the tyres. */
    get whiteRubber() {
        return this.band;
    }
    /** 1 is the glass as it mirrors in the studio. */
    set glassShine(value) {
        this.glass.reflectivity = value;
        // the flat windscreen would turn white when the sun glints on it
        this.glass.specular = 0.9 * value;
    }
    wear(choices) {
        var dark = NaN;
        this.paint.color = choices.paint.rgb;
        this.paint.metallic = choices.metallic;
        this.rim.color = choices.rim.rgb;
        var dark = choices.tint / 100;
        this.glass.alpha = 0.16 + 0.76 * dark;
        this.glass.color = this.mix(0x9fc4d4, 0x05080b, dark);
        this.headLens.color = choices.lights ? 0xfff6d0 : 0xcfd6d8;
        this.headLens.emissive = choices.lights ? 1.3 : 0;
        this.tailLens.emissive = choices.lights ? 1.6 : 0;
        this.amberLens.emissive = choices.lights ? 1.1 : 0;
    }
    /** Swaps what the paint, glass and chrome reflect. */
    reflect(environment) {
        this.paint.environmentMap = environment;
        this.rim.environmentMap = environment;
        this.glass.environmentMap = environment;
        this.chrome.environmentMap = environment;
    }
    /** Which of the car's materials this is; a material kept from the file answers with its own name. */
    roleOf(material) {
        var name = null;
        for (var name of __keys(this.byRole)) {
            if (this.byRole[name] == material)
                return name;
        }
        return material == this.headLens ? "head_lens" : material.name;
    }
    /** Swaps the glTF materials for ours, by the role each surface has on the car. */
    dress(node, headlight) {
        var mesh = null, i = 0;
        if (node.name.indexOf("headlight") == 0)
            headlight = true;
        var mesh = __as(node, Mesh);
        // what is not one of the file's names keeps its material: it may be one of ours already
        if (mesh && this.byRole[mesh.material.name])
            mesh.material = this.materialFor(mesh, headlight);
        for (var i = ((0) | 0); i < node.numChildren; (i = ((i + 1) | 0)))
            this.dress(node.getChildAt(i), headlight);
    }
    /** The material of ours for the role the surface has where it sits. */
    materialFor(mesh, headlight) {
        var role = null;
        var role = this.painting.roleOn(this.namesAbove(mesh), __m["shared/MaterialRole"].of(mesh.material.name)).name;
        return headlight && role == "light_clear" ? this.headLens : this.byRole[role];
    }
    namesAbove(node) {
        var names = null;
        var names = [];
        for (; node; node = node.parent)
            names.push(node.name);
        return names;
    }
    lens(color) {
        var out = null;
        color = ((color) >>> 0);
        var out = new ColorMaterial(color);
        out.specular = 0.9;
        out.gloss = 90;
        out.doubleSided = true;
        return out;
    }
    matte(color, shine) {
        var out = null;
        color = ((color) >>> 0);
        var out = new ColorMaterial(color);
        out.specular = shine;
        out.gloss = 16;
        out.doubleSided = true;
        return out;
    }
    mix(a, b, t) {
        var out = 0, shift = 0, from = 0, to = 0;
        a = ((a) >>> 0);
        b = ((b) >>> 0);
        var out = ((0) >>> 0);
        for (var shift of __values([16, 8, 0])) {
            shift = ((shift) | 0);
            var from = (((a >> shift) & 255) | 0);
            var to = (((b >> shift) & 255) | 0);
            (out = ((out | (int(from + (to - from) * t) << shift)) >>> 0));
        }
        return ((out) >>> 0);
    }
}
CarMaterials.prototype.paint = null;
CarMaterials.prototype.rim = null;
CarMaterials.prototype.glass = null;
CarMaterials.prototype.chrome = null;
CarMaterials.prototype.headLens = null;
CarMaterials.prototype.tailLens = null;
CarMaterials.prototype.amberLens = null;
CarMaterials.prototype.band = null;
__m["assembly/infrastructure/CarMaterials"] = CarMaterials;
__registerClass("assembly.infrastructure.CarMaterials", CarMaterials);
})();
// assembly/infrastructure/RollingWheels.hts
(() => {
/**
 * The wheels of the car in the scene: it moves and re-shapes the meshes by what the clearance allows.
 * Rim and hubcap scale about the hub and the car rides so that the tyre stays on the ground; the sizes as
 * modelled leave every mesh exactly as it came.
 */
class RollingWheels {
    constructor(modelled, limits) {
        __field(this, "result", null);
        __field(this, "styles", {});
        __field(this, "modelled", null);
        __field(this, "limits", null);
        __field(this, "corners", []);
        __field(this, "tyres", []);
        __field(this, "walls", []);
        __field(this, "rings", []);
        __field(this, "surface", null);
        __field(this, "solved", {});
        this.modelled = modelled;
        this.limits = limits;
        this.result = { applied: { rimSize: modelled.rimSize, profile: modelled.profile, tyreWidth: modelled.tyreWidth,
                offset: 0, camber: 0 }, limited: [] };
    }
    /** `wheel` is one of the four wheel nodes, sitting on its hub as modelled. */
    corner(wheel, side) {
        side = ((side) | 0);
        this.corners.push({ node: wheel, side: side, x: wheel.x, y: wheel.y });
    }
    /** A wheel of this style on a corner, its tyre wearing a hidden band of this material on `face`. */
    wheel(style, holder, face, band) {
        var found = null, tyre = null, ring = null;
        face = ((face) | 0);
        if (!this.styles[style])
            this.styles[style] = { rims: [], tyres: [], section: null, clearance: null };
        var found = { tyres: [], rimRadius: 0 };
        this.collect(holder, this.styles[style], "", found);
        for (var tyre of __values(__am(found, "tyres"))) {
            var ring = new Mesh(this.wallOf(tyre.geometry, face, __am(found, "rimRadius")).geometry, band);
            ring.name = "whitewall";
            ring.visible = false;
            tyre.addChild(ring);
            this.rings.push(ring);
        }
    }
    collect(node, style, part, found) {
        var mesh = null, shape = null, v = 0, i = 0;
        if (/_tire$/.test(node.name))
            part = "tyre";
        else if (/_rim$/.test(node.name))
            part = "rim";
        if (part != "tyre" && /_(rim|hubcap)$/.test(node.name))
            style.rims.push(node);
        var mesh = __as(node, Mesh);
        if (mesh && part == "tyre") {
            var shape = this.shapeOf(mesh);
            if (style.tyres.indexOf(shape) < 0)
                style.tyres.push(shape);
            found.tyres.push(mesh);
        }
        else if (mesh && part == "rim") {
            var positions = mesh.geometry.positions;
            for (var v = ((0) | 0); v < positions.length; (v = ((v + (3)) | 0))) {
                found.rimRadius = Math.max(__am(found, "rimRadius"), Math.sqrt(positions[v + 1] * positions[v + 1] + positions[v + 2] * positions[v + 2]));
            }
        }
        for (var i = ((0) | 0); i < node.numChildren; (i = ((i + 1) | 0)))
            this.collect(node.getChildAt(i), style, part, found);
    }
    shapeOf(mesh) {
        var known = null, shape = null;
        for (var known of __values(this.tyres)) {
            if (known.geometry == mesh.geometry)
                return known;
        }
        var shape = new __m["assembly/infrastructure/TyreShape"](mesh.geometry);
        this.tyres.push(shape);
        return shape;
    }
    wallOf(tyre, side, rimRadius) {
        var known = null, wall = null;
        side = ((side) | 0);
        for (var known of __values(this.walls)) {
            if (known.tyre == tyre)
                return known;
        }
        var wall = new __m["assembly/infrastructure/WhitewallRing"](tyre, side, rimRadius);
        this.walls.push(wall);
        return wall;
    }
    shell(body) {
        this.surface = new __m["assembly/infrastructure/BodySurface"](body, this.corners);
    }
    /** Sizes the wheels and returns how far the hubs rose from where they were modelled. */
    apply(choices) {
        var fit = null, rimScale = NaN, sidewall = NaN, style = null, rim = null, tyre = null, current = null, width = NaN, lift = NaN, corner = null, wall = null;
        this.result = this.validated({ wheels: choices.wheels.value, rimSize: choices.rimSize, profile: choices.profile,
            tyreWidth: choices.tyreWidth, offset: choices.offset, camber: choices.camber, height: choices.height });
        var fit = __am(this.result, "applied");
        var rimScale = fit.rimSize / this.modelled.rimSize;
        var sidewall = (fit.profile * fit.tyreWidth) / (this.modelled.profile * this.modelled.tyreWidth);
        for (var style of __values(this.styles)) {
            for (var rim of __values(__am(style, "rims")))
                rim.scaleY = rim.scaleZ = rimScale;
        }
        for (var tyre of __values(this.tyres))
            tyre.shape(rimScale, sidewall);
        var current = this.styles[choices.wheels.value].tyres[0];
        var width = fit.tyreWidth / this.modelled.tyreWidth;
        var lift = -current.lowest(width, Math.abs(__am(fit, "camber")) * Math.PI / 180) - current.outer;
        for (var corner of __values(this.corners)) {
            corner.node.scaleX = width;
            corner.node.x = corner.x + corner.side * fit.offset / 1000;
            corner.node.y = corner.y + lift;
            // negative camber leans the top of the wheel towards the car
            corner.node.rotationZ = -corner.side * fit.camber;
        }
        for (var wall of __values(this.walls))
            wall.shape(rimScale, sidewall);
        return lift;
    }
    showBand(visible) {
        var ring = null;
        for (var ring of __values(this.rings))
            ring.visible = visible;
    }
    /** What may go on the car for these choices, kept so a slider drag does not repeat the search. */
    validated(asked) {
        var key = null, on = null, limited = null, held = null;
        var key = [__am(asked, "wheels"), __am(asked, "rimSize"), __am(asked, "profile"), __am(asked, "tyreWidth"), __am(asked, "offset"), __am(asked, "camber"), __am(asked, "height")].join(" ");
        if (!this.solved[key]) {
            var on = this.clearanceOf(__am(asked, "wheels")).apply(new __m["catalog/published/WheelSettings"](__am(asked, "rimSize"), __am(asked, "profile"), __am(asked, "tyreWidth"), __am(asked, "offset"), __am(asked, "camber")), __am(asked, "height"));
            var limited = [];
            for (var held of __values(on.held)) {
                limited.push({ field: held.field, requested: held.asked, applied: held.applied });
            }
            this.solved[key] = { applied: { rimSize: on.rimSize, profile: on.profile, tyreWidth: on.tyreWidth,
                    offset: on.offset, camber: on.camber }, limited: limited };
        }
        return this.solved[key];
    }
    /** Whether a tyre of this place would come within the gap of the body: asked by the tools. */
    touches(style, rimSize, tyreWidth, rideHeight, profile, offset, camber) {
        var sidewall = NaN, section = null, arch = null;
        rimSize = ((rimSize) | 0);
        tyreWidth = ((tyreWidth) | 0);
        rideHeight = ((rideHeight) | 0);
        var sidewall = (profile * tyreWidth) / (this.modelled.profile * this.modelled.tyreWidth);
        // the modelled wheel is always shown as it is
        if (rimSize == this.modelled.rimSize && tyreWidth == this.modelled.tyreWidth && offset == 0 && camber == 0
            && sidewall <= 1)
            return false;
        var section = this.sectionOf(style);
        for (var arch of __values(this.surface.arches())) {
            if (arch.largestSidewall(section, rimSize / this.modelled.rimSize, tyreWidth / this.modelled.tyreWidth, offset, camber, rideHeight, sidewall) < sidewall)
                return true;
        }
        return false;
    }
    /** Styles with the same tyre section get the same answers. */
    sectionKey(style) {
        return JSON.stringify(this.sectionOf(style));
    }
    sectionOf(style) {
        var known = null;
        var known = this.styles[style];
        if (!known.section)
            known.section = __m["assembly/infrastructure/TyreShape"].section(__am(known, "tyres"));
        return __am(known, "section");
    }
    clearanceOf(style) {
        var known = null;
        var known = this.styles[style];
        if (!known.clearance) {
            known.clearance = new __m["assembly/domain/WheelClearance"](this.surface.arches(), this.sectionOf(style), this.modelled, this.limits);
        }
        return __am(known, "clearance");
    }
}
RollingWheels.prototype.result = null;
RollingWheels.prototype.modelled = null;
RollingWheels.prototype.limits = null;
RollingWheels.prototype.surface = null;
__m["assembly/infrastructure/RollingWheels"] = RollingWheels;
__registerClass("assembly.infrastructure.RollingWheels", RollingWheels);
})();
// assembly/infrastructure/SceneCarStage.hts
(() => {
/** The assembled car in the 3D scene; where each part goes comes from its attachment points. */
class SceneCarStage {
    /* the fog lamps share the headlight switch */
    static FOG = "acc_fog_lights";
    /* the sport exhaust takes the place of the tips the model comes with, when it has them */
    static SPORT_EXHAUST = "acc_exhaust_sport";
    static STOCK_EXHAUSTS = ["exhaust_stock", "chassis_exhaust"];
    /** `originals` are the parts that come in the model: the wheels first, then the rest. */
    constructor(model, materials, work, openings, originals) {
        __field(this, "root", null);
        __field(this, "materials", null);
        __field(this, "work", null);
        __field(this, "body", null);
        __field(this, "bodyBase", NaN);
        __field(this, "highlighter", new __m["assembly/infrastructure/PartHighlighter"]());
        __field(this, "moving", null);
        __field(this, "placed", {});
        __field(this, "seats", {});
        __field(this, "accessories", {});
        var part = null;
        this.root = model;
        this.materials = materials;
        this.work = work;
        this.moving = new __m["assembly/infrastructure/MovingParts"](model, openings);
        this.body = this.root.findChild("suspension_body");
        this.bodyBase = this.body.y;
        materials.dress(this.root, false);
        for (var part of __values(originals))
            this.keep(part);
        work.shell(this.body);
    }
    /** The accessories already loaded, by id: read by the fit checks. */
    fitted() {
        return this.accessories;
    }
    /** Hangs the file of a part, hidden, on each of its attachment points. */
    mount(part, model) {
        var id = null, wheels = false, nodes = null, point = null, support = null, node = null, rest = null;
        var id = part.id.value;
        var wheels = part.kind == __m["assembly/domain/MountedPart"].WHEELS;
        this.materials.dress(model, id == SceneCarStage.FOG);
        var nodes = [];
        this.seats[id] = [];
        for (var point of __values(part.points)) {
            var support = this.root.findChild(point.node);
            var node;
            if (wheels) {
                node = new Object3D();
                node.addChild(model.findChild("wheel_" + id).clone());
                node.rotationY = point.turn;
                this.seat(node, [0, 0, 0], point);
            }
            else {
                node = model.findChild(point.piece != null ? point.piece : id);
                var rest = this.restOf(support);
                this.seats[id].push([node.x - rest[0], node.y - rest[1], node.z - rest[2]]);
                this.seat(node, this.seats[id][nodes.length], point);
            }
            node.scaleX *= point.scale[0];
            node.scaleY *= point.scale[1];
            node.scaleZ *= point.scale[2];
            node.visible = false;
            support.addChild(node);
            nodes.push(node);
            if (wheels)
                this.work.wheel(id, node, 1, this.materials.whiteRubber);
        }
        this.placed[id] = nodes;
        if (part.kind == __m["assembly/domain/MountedPart"].ACCESSORY)
            this.accessories[id] = nodes[0];
    }
    show(car, choices) {
        var shown = null, part = null, stock = null, tips = null, id = null, nodes = null, i = 0;
        this.clearHighlight();
        this.materials.wear(choices);
        this.body.y = this.bodyBase + choices.height / 100 + this.work.apply(choices);
        this.work.showBand(choices.whitewall);
        var shown = {};
        for (var part of __values(car.visibleParts()))
            shown[part.id.value] = part;
        for (var stock of __values(SceneCarStage.STOCK_EXHAUSTS)) {
            var tips = this.root.findChild(stock);
            if (tips)
                tips.visible = !(SceneCarStage.SPORT_EXHAUST in shown);
        }
        for (var id of __keys(this.placed)) {
            var nodes = this.placed[id];
            for (var i = ((0) | 0); i < nodes.length; (i = ((i + 1) | 0))) {
                nodes[i].visible = id in shown;
                if (id in shown && id in this.seats && this.seats[id].length)
                    this.seat(nodes[i], this.seats[id][i], shown[id].points[i]);
            }
        }
    }
    highlight(part) { this.highlighter.mark(this.root.findChild(part.value)); }
    clearHighlight() { this.highlighter.clear(); }
    animate(open) {
        this.moving.animate(open);
    }
    openingOf(node) {
        return this.moving.openingOf(node);
    }
    /** Wheels of the model get a holder, to be hidden and sized. */
    keep(part) {
        var nodes = null, point = null, node = null, holder = null, side = 0;
        var nodes = [];
        for (var point of __values(part.points)) {
            var node = this.root.findChild(point.node);
            if (part.kind == __m["assembly/domain/MountedPart"].WHEELS) {
                var holder = new Object3D();
                while (node.numChildren)
                    holder.addChild(node.getChildAt(0));
                node.addChild(holder);
                var side = ((node.x >= 0 ? 1 : -1) | 0);
                this.work.corner(node, side);
                this.work.wheel(part.id.value, holder, side, this.materials.whiteRubber);
                node = holder;
            }
            nodes.push(node);
        }
        this.placed[part.id.value] = nodes;
    }
    seat(node, from, point) {
        node.x = from[0] + point.position[0];
        node.y = from[1] + point.position[1];
        node.z = from[2] + point.position[2];
    }
    /** Where the support rests in car space, with the suspension at its modelled height. */
    restOf(support) {
        var at = null, node = null;
        var at = [0, 0, 0];
        for (var node = support; node && node != this.root; node = node.parent) {
            at[0] += node.x;
            at[1] += node == this.body ? this.bodyBase : node.y;
            at[2] += node.z;
        }
        return at;
    }
}
SceneCarStage.prototype.root = null;
SceneCarStage.prototype.materials = null;
SceneCarStage.prototype.work = null;
SceneCarStage.prototype.body = null;
SceneCarStage.prototype.bodyBase = NaN;
SceneCarStage.prototype.moving = null;
__implements(SceneCarStage, [__m["assembly/domain/ICarStage"], __m["assembly/published/IStandingCar"]]);
__m["assembly/infrastructure/SceneCarStage"] = SceneCarStage;
__registerClass("assembly.infrastructure.SceneCarStage", SceneCarStage);
})();
// catalog/published/CarProfile.hts
(() => {
/** What the other contexts see of a model of car: its name and the lines it was made in. */
class CarProfile {
    constructor(id, label, lines) {
        __field(this, "identity", null);
        __field(this, "title", null);
        __field(this, "families", null);
        this.identity = id;
        this.title = label;
        this.families = lines.slice();
        Object.freeze(this);
    }
    get id() {
        return this.identity;
    }
    get label() {
        return this.title;
    }
    get lines() {
        return this.families.slice();
    }
}
CarProfile.prototype.identity = null;
CarProfile.prototype.title = null;
CarProfile.prototype.families = null;
__m["catalog/published/CarProfile"] = CarProfile;
__registerClass("catalog.published.CarProfile", CarProfile);
})();
// catalog/domain/Publication.hts
(() => {
/** Turns a version into the published language: no CarVersion leaves the catalogue through it. */
class Publication {
    constructor(commonParts) {
        __field(this, "stock", {});
        var part = null;
        for (var part of __values(commonParts))
            this.stock["#" + part.id.value] = part;
        Object.freeze(this);
    }
    offerOf(version) {
        var wheels = null, bumpers = null, extras = null, offered = null, part = null;
        var wheels = [];
        var bumpers = [];
        var extras = [];
        for (var offered of __values(version.offers)) {
            var part = this.stock["#" + offered.value];
            if (part.kind.equals(__m["catalog/domain/PartKind"].WHEELS))
                wheels.push(offered);
            else if (part.kind.equals(__m["catalog/domain/PartKind"].BUMPERS))
                bumpers.push(offered);
            else
                extras.push(new __m["catalog/published/AccessoryRule"](offered, part.requires, part.incompatible));
        }
        return new __m["catalog/published/VersionOffer"](version.id, version.label, wheels, bumpers, extras, version.openings, version.palette, version.limits, version.factory, version.partNames);
    }
    mountSheetOf(version) {
        var replacements = null, worn = null, files = null, own = null, offered = null, file = null, fixings = null, mounting = null, key = null;
        var replacements = {};
        for (var worn of __values(version.parts))
            replacements[worn.node] = worn.file;
        var files = {};
        var own = version.partFiles;
        for (var offered of __values(version.offers)) {
            var file = offered.value in own ? own[offered.value] : this.stock["#" + offered.value].file;
            if (file != null)
                files[offered.value] = file;
        }
        var fixings = {};
        for (var mounting of __values(version.mountings)) {
            var key = mounting.part.value + " " + mounting.on;
            if (!(key in fixings))
                fixings[key] = [];
            fixings[key].push(mounting.point);
        }
        return new __m["catalog/published/MountSheet"](version.id, version.model, version.nodes, version.openings, replacements, files, fixings);
    }
}
__m["catalog/domain/Publication"] = Publication;
__registerClass("catalog.domain.Publication", Publication);
})();
// catalog/domain/CarModel.hts
(() => {
/** A model of car: an entity, the same one when its name or its measures are corrected. */
class CarModel {
    constructor(id, label, base, lines, measures) {
        __field(this, "identity", null);
        __field(this, "title", null);
        __field(this, "first", null);
        __field(this, "families", null);
        __field(this, "expected", null);
        this.identity = id;
        this.title = label;
        this.first = base;
        this.families = lines.slice();
        this.expected = measures;
        Object.freeze(this);
    }
    get id() {
        return this.identity;
    }
    get label() {
        return this.title;
    }
    /** The version every other one of this model descends from. */
    get base() {
        return this.first;
    }
    get lines() {
        return this.families.slice();
    }
    get measures() {
        return this.expected;
    }
    get profile() {
        var names = null, line = null;
        var names = [];
        for (var line of __values(this.families))
            names.push(line.label);
        return new __m["catalog/published/CarProfile"](this.identity, this.title, names);
    }
    sameAs(other) {
        return other != null && this.identity.equals(other.id);
    }
}
CarModel.prototype.identity = null;
CarModel.prototype.title = null;
CarModel.prototype.first = null;
CarModel.prototype.families = null;
CarModel.prototype.expected = null;
__m["catalog/domain/CarModel"] = CarModel;
__registerClass("catalog.domain.CarModel", CarModel);
})();
// catalog/domain/CommonPart.hts
(() => {
/** A part that any version may offer: an entity, the same one for as long as its id is. */
class CommonPart {
    constructor(id, label, kind, modelled = null, requires = null, incompatible = null, file = null) {
        __field(this, "identity", null);
        __field(this, "title", null);
        __field(this, "sort", null);
        __field(this, "size", null);
        __field(this, "needed", null);
        __field(this, "refused", null);
        __field(this, "source", null);
        this.identity = id;
        this.title = label;
        CommonPart.demandSize(id, kind, modelled);
        this.sort = kind;
        this.size = modelled;
        this.needed = requires != null ? requires.slice() : [];
        this.refused = incompatible != null ? incompatible.slice() : [];
        this.source = file;
        Object.freeze(this);
    }
    static demandSize(id, kind, modelled) {
        if (kind.equals(__m["catalog/domain/PartKind"].WHEELS) == (modelled != null))
            return;
        throw new __m["shared/DomainError"]("roda-modelada", id.value + ": a wheel, and only a wheel, says its modelled size");
    }
    get id() {
        return this.identity;
    }
    get label() {
        return this.title;
    }
    get kind() {
        return this.sort;
    }
    get modelled() {
        return this.size;
    }
    get requires() {
        return this.needed.slice();
    }
    get incompatible() {
        return this.refused.slice();
    }
    /** The file of the part; null for the original ones, which come in each version's model. */
    get file() {
        return this.source;
    }
    sameAs(other) {
        return other != null && this.identity.equals(other.id);
    }
}
CommonPart.prototype.identity = null;
CommonPart.prototype.title = null;
CommonPart.prototype.sort = null;
CommonPart.prototype.size = null;
CommonPart.prototype.needed = null;
CommonPart.prototype.refused = null;
CommonPart.prototype.source = null;
__m["catalog/domain/CommonPart"] = CommonPart;
__registerClass("catalog.domain.CommonPart", CommonPart);
})();
// catalog/domain/VersionRules.hts
(() => {
/** What each version of the catalogue has to satisfy on its own. */
class VersionRules {
    constructor(commonParts) {
        __field(this, "stock", {});
        var part = null;
        for (var part of __values(commonParts))
            this.stock["#" + part.id.value] = part;
        Object.freeze(this);
    }
    demand(version) {
        this.demandNodes(version);
        this.demandSupports(version);
        this.demandCompanions(version);
        this.demandFactoryParts(version);
        this.demandFactoryHeight(version);
        this.demandFactorySettings(version);
    }
    demandNodes(version) {
        var opening = null, part = null, mounting = null, named = null;
        for (var opening of __values(version.openings))
            this.demandNode(version, "openings", opening.node);
        for (var part of __values(version.parts)) {
            this.demandNode(version, "parts", part.node);
            if (part.parent != null)
                this.demandNode(version, "parts", part.parent);
        }
        for (var mounting of __values(version.mountings))
            this.demandNode(version, "attach", mounting.point.node);
        for (var named of __keys(version.partNames))
            this.demandNode(version, "partNames", named);
    }
    /** Every offered part is in the catalogue and can be fixed whichever bumper is on. */
    demandSupports(version) {
        var bumpers = null, id = null, offered = null;
        var bumpers = [];
        for (var id of __values(version.offers)) {
            if (this.partOf(version, id).kind.equals(__m["catalog/domain/PartKind"].BUMPERS))
                bumpers.push(id.value);
        }
        for (var offered of __values(version.offers))
            this.demandSupport(version, offered, bumpers);
    }
    /** What an offered part requires or refuses is offered too. */
    demandCompanions(version) {
        var chosen = null, part = null, other = null;
        for (var chosen of __values(version.offers)) {
            var part = this.partOf(version, chosen);
            for (var other of __values(part.requires.concat(part.incompatible))) {
                if (this.offers(version, other))
                    continue;
                throw new __m["shared/DomainError"]("I4", version.id.value + ", offers: " + chosen.value + " cites " + other.value
                    + ", which is not offered");
            }
        }
    }
    /** The wheels and the bumper it leaves the factory with are on its own offer. */
    demandFactoryParts(version) {
        if (version.factory == null)
            throw new __m["shared/DomainError"]("I7", version.id.value + ", factory: nothing is stated");
        this.demandFactoryPart(version, "factory.wheels", version.factory.wheels, __m["catalog/domain/PartKind"].WHEELS);
        this.demandFactoryPart(version, "factory.bumpers", version.factory.bumpers, __m["catalog/domain/PartKind"].BUMPERS);
    }
    demandFactoryPart(version, field, id, kind) {
        if (this.offers(version, id) && this.partOf(version, id).kind.equals(kind))
            return;
        throw new __m["shared/DomainError"]("I7", version.id.value + ", " + field + ": " + id.value + " is not on offer as " + kind.name);
    }
    /** The player can set the controls back to how the version left the factory. */
    demandFactoryHeight(version) {
        if (version.limits == null)
            this.unreachable(version, "limits", "nothing is stated");
        if (!version.limits.height.reaches(version.factory.height)) {
            this.unreachable(version, "factory.height", version.factory.height + " cm is beyond the limits");
        }
    }
    demandFactorySettings(version) {
        var settings = null, field = null;
        var settings = version.factory.wheelSettings;
        if (settings == null)
            this.unreachable(version, "factory.wheelSettings", "nothing is stated");
        var field = version.limits.wheels.unreachable(settings);
        if (field != null)
            this.unreachable(version, "factory.wheelSettings." + field, "the control cannot stop there");
    }
    unreachable(version, field, why) {
        throw new __m["shared/DomainError"]("I12", version.id.value + ", " + field + ": " + why);
    }
    offers(version, part) {
        var id = null;
        for (var id of __values(version.offers)) {
            if (id.equals(part))
                return true;
        }
        return false;
    }
    partOf(version, id) {
        var part = null;
        var part = this.stock["#" + id.value];
        if (part == null) {
            throw new __m["shared/DomainError"]("I3", version.id.value + ", offers: there is no common part " + id.value);
        }
        return part;
    }
    demandSupport(version, part, bumpers) {
        var on = null, mounting = null, everyBumper = false, bumper = null, car = null;
        var on = [];
        for (var mounting of __values(version.mountings)) {
            if (mounting.part.equals(part))
                on.push(mounting.on);
        }
        if (on.indexOf(__m["catalog/domain/Mounting"].ANY) >= 0)
            return;
        var everyBumper = bumpers.length > 0;
        for (var bumper of __values(bumpers))
            everyBumper = everyBumper && on.indexOf(bumper) >= 0;
        if (everyBumper)
            return;
        // a support counts only in its own version, so a part is common only within that version's car
        var car = version.car != null ? " of " + version.car.value : "";
        throw new __m["shared/DomainError"]("I3", version.id.value + car + ", attach: " + part.value + " lacks a support");
    }
    demandNode(version, field, node) {
        if (version.nodes.indexOf(node) >= 0)
            return;
        throw new __m["shared/DomainError"]("I2", version.id.value + ", " + field + ": there is no node " + node);
    }
}
__m["catalog/domain/VersionRules"] = VersionRules;
__registerClass("catalog.domain.VersionRules", VersionRules);
})();
// catalog/domain/Lineage.hts
(() => {
/** Who derives from whom in the catalogue. */
class Lineage {
    constructor(versions) {
        __field(this, "byId", {});
        var version = null;
        for (var version of __values(versions))
            this.byId["#" + version.id.value] = version;
        Object.freeze(this);
    }
    /** Climbing from parent to parent reaches a base without passing anyone twice. */
    demandBaseOf(version) {
        var seen = null, at = null;
        var seen = {};
        var at = version;
        while (at.parent != null) {
            seen["#" + at.id.value] = true;
            if (seen["#" + at.parent.value])
                this.refuse(version, "the inheritance goes round");
            at = this.byId["#" + at.parent.value];
            if (at == null)
                this.refuse(version, "a parent is missing from the catalogue");
        }
        this.demandSameCar(version);
    }
    /** Inheritance stays inside one model of car (I11). */
    demandSameCar(version) {
        var parent = null;
        if (version.parent == null || version.car == null)
            return;
        var parent = this.byId["#" + version.parent.value];
        if (version.car.equals(parent.car))
            return;
        throw new __m["shared/DomainError"]("I11", version.id.value + ", extends: " + parent.id.value + " is of another car");
    }
    refuse(version, why) {
        throw new __m["shared/DomainError"]("I6", version.id.value + ", extends: " + why);
    }
}
__m["catalog/domain/Lineage"] = Lineage;
__registerClass("catalog.domain.Lineage", Lineage);
})();
// catalog/domain/PartRules.hts
(() => {
/** What the requirements between common parts have to satisfy, whatever the version. */
class PartRules {
    constructor(commonParts) {
        __field(this, "stock", {});
        __field(this, "parts", null);
        var part = null;
        this.parts = commonParts.slice();
        for (var part of __values(this.parts))
            this.stock["#" + part.id.value] = part;
        Object.freeze(this);
    }
    demand() {
        var part = null, needed = null;
        for (var part of __values(this.parts)) {
            var needed = this.neededBy(part);
            if (needed.indexOf(part) >= 0)
                this.refuse(part, "requires itself");
            needed.push(part);
            this.demandPeace(part, needed);
        }
    }
    /** Everything the part requires, directly or through another. */
    neededBy(part) {
        var found = null, waiting = null, next = null;
        var found = [];
        var waiting = part.requires;
        while (waiting.length) {
            var next = this.partOf(waiting.pop());
            if (next == null || found.indexOf(next) >= 0)
                continue;
            found.push(next);
            waiting = waiting.concat(next.requires);
        }
        return found;
    }
    partOf(id) {
        return this.stock["#" + id.value];
    }
    demandPeace(part, together) {
        var one = null, enemy = null;
        for (var one of __values(together)) {
            for (var enemy of __values(one.incompatible)) {
                if (together.indexOf(this.partOf(enemy)) >= 0)
                    this.refuse(part, "needs " + one.id.value
                        + " together with " + enemy.value + ", which it refuses");
            }
        }
    }
    refuse(part, why) {
        throw new __m["shared/DomainError"]("I5", part.id.value + ", requires: it " + why);
    }
}
PartRules.prototype.parts = null;
__m["catalog/domain/PartRules"] = PartRules;
__registerClass("catalog.domain.PartRules", PartRules);
})();
// catalog/domain/ProductionLine.hts
(() => {
/** A family of versions made in one place, as the data names it. */
class ProductionLine {
    constructor(id, label) {
        __field(this, "key", null);
        __field(this, "title", null);
        this.key = id;
        this.title = label;
        Object.freeze(this);
    }
    get id() {
        return this.key;
    }
    get label() {
        return this.title;
    }
    equals(other) {
        return other != null && other.id == this.key && other.label == this.title;
    }
}
ProductionLine.prototype.key = null;
ProductionLine.prototype.title = null;
__m["catalog/domain/ProductionLine"] = ProductionLine;
__registerClass("catalog.domain.ProductionLine", ProductionLine);
})();
// catalog/published/FactorySetup.hts
(() => {
/** How the version leaves the factory. */
class FactorySetup {
    constructor(wheels, bumpers, wheelSettings = null, height = 0, whitewall = false) {
        __field(this, "rolling", null);
        __field(this, "guarding", null);
        __field(this, "adjusted", null);
        __field(this, "lift", 0);
        __field(this, "banded", false);
        height = ((height) | 0);
        this.rolling = wheels;
        this.guarding = bumpers;
        this.adjusted = wheelSettings;
        this.lift = ((height) | 0);
        this.banded = whitewall;
        Object.freeze(this);
    }
    get wheels() {
        return this.rolling;
    }
    get bumpers() {
        return this.guarding;
    }
    get wheelSettings() {
        return this.adjusted;
    }
    /** Suspension offset in centimetres. */
    get height() {
        return ((this.lift) | 0);
    }
    /** Whether the tyres leave the factory with the white band. */
    get whitewall() {
        return this.banded;
    }
    equals(other) {
        if (other == null || !other.wheels.equals(this.rolling) || !other.bumpers.equals(this.guarding))
            return false;
        if (other.height != this.lift || other.whitewall != this.banded)
            return false;
        return this.adjusted == null ? other.wheelSettings == null : this.adjusted.equals(other.wheelSettings);
    }
}
FactorySetup.prototype.rolling = null;
FactorySetup.prototype.guarding = null;
FactorySetup.prototype.adjusted = null;
FactorySetup.prototype.lift = 0;
FactorySetup.prototype.banded = false;
__m["catalog/published/FactorySetup"] = FactorySetup;
__registerClass("catalog.published.FactorySetup", FactorySetup);
})();
// catalog/published/Palette.hts
(() => {
/** The colours of the time offered by a version. */
class Palette {
    /** The fewest colours a version may offer. */
    static FEWEST = ((6) | 0);
    constructor(colors, approximate) {
        __field(this, "shades", null);
        __field(this, "approximated", false);
        if (colors.length < Palette.FEWEST) {
            throw new __m["shared/DomainError"]("I9", "a palette of " + colors.length + " colours is too small");
        }
        this.shades = colors.slice();
        this.approximated = approximate;
        Object.freeze(this);
    }
    get colors() {
        return this.shades.slice();
    }
    get approximate() {
        return this.approximated;
    }
    equals(other) {
        var theirs = null, i = 0;
        if (other == null || other.approximate != this.approximated)
            return false;
        var theirs = other.colors;
        if (theirs.length != this.shades.length)
            return false;
        for (var i = ((0) | 0); i < this.shades.length; (i = ((i + 1) | 0))) {
            if (!this.shades[i].equals(theirs[i]))
                return false;
        }
        return true;
    }
}
Palette.prototype.shades = null;
Palette.prototype.approximated = false;
__m["catalog/published/Palette"] = Palette;
__registerClass("catalog.published.Palette", Palette);
})();
// catalog/published/VersionLimits.hts
(() => {
/** The limits of what the player may choose on a version. */
class VersionLimits {
    constructor(height, tint, wheels) {
        __field(this, "suspension", null);
        __field(this, "glass", null);
        __field(this, "rolling", null);
        this.suspension = height;
        this.glass = tint;
        this.rolling = wheels;
        Object.freeze(this);
    }
    get height() {
        return this.suspension;
    }
    get tint() {
        return this.glass;
    }
    get wheels() {
        return this.rolling;
    }
    equals(other) {
        return other != null && other.height.equals(this.suspension) && other.tint.equals(this.glass)
            && other.wheels.equals(this.rolling);
    }
}
VersionLimits.prototype.suspension = null;
VersionLimits.prototype.glass = null;
VersionLimits.prototype.rolling = null;
__m["catalog/published/VersionLimits"] = VersionLimits;
__registerClass("catalog.published.VersionLimits", VersionLimits);
})();
// catalog/domain/VersionDelta.hts
(() => {
/** What one version states about itself; what is left null is taken from the parent. */
class VersionDelta {
    constructor(id, line, years, palette, nodes = null, openings = null, parts = null, offers = null, mountings = null, removed = null, factory = null, limits = null, label = null, model = null, partNames = null, car = null, files = null, available = true) {
        __field(this, "identity", null);
        __field(this, "family", null);
        __field(this, "made", null);
        __field(this, "shades", null);
        __field(this, "tree", null);
        __field(this, "doors", null);
        __field(this, "worn", null);
        __field(this, "offered", null);
        __field(this, "fixings", null);
        __field(this, "dropped", null);
        __field(this, "leaves", null);
        __field(this, "bounds", null);
        __field(this, "title", null);
        __field(this, "shell", null);
        __field(this, "names", null);
        __field(this, "of", null);
        __field(this, "own", null);
        __field(this, "ready", false);
        this.ready = available;
        this.of = car;
        this.identity = id;
        this.family = line;
        this.made = years;
        this.shades = palette;
        this.tree = nodes != null ? nodes.slice() : [];
        this.doors = openings != null ? openings.slice() : [];
        this.worn = parts != null ? parts.slice() : [];
        this.offered = offers != null ? offers.slice() : null;
        this.fixings = mountings != null ? mountings.slice() : [];
        this.dropped = removed != null ? removed.slice() : [];
        this.leaves = factory;
        this.bounds = limits;
        this.title = label;
        this.shell = model;
        this.names = VersionDelta.copyOf(partNames);
        this.own = VersionDelta.copyOf(files);
        Object.freeze(this);
    }
    /** The caller and the delta never share a map. */
    static copyOf(map) {
        var copy = null, key = null;
        var copy = {};
        for (var key of __keys(map))
            copy[key] = map[key];
        return copy;
    }
    get id() {
        return this.identity;
    }
    get car() {
        return this.of;
    }
    /** False while the version is announced and cannot be chosen yet. A child states its own. */
    get available() {
        return this.ready;
    }
    get line() {
        return this.family;
    }
    get years() {
        return this.made;
    }
    get palette() {
        return this.shades;
    }
    get nodes() {
        return this.tree.slice();
    }
    get openings() {
        return this.doors.slice();
    }
    get parts() {
        return this.worn.slice();
    }
    get offers() {
        return this.offered != null ? this.offered.slice() : null;
    }
    get factory() {
        return this.leaves;
    }
    get limits() {
        return this.bounds;
    }
    get label() {
        return this.title;
    }
    /** The file of the car the version starts from. */
    get model() {
        return this.shell;
    }
    /** node → the name shown to the player */
    get partNames() {
        return VersionDelta.copyOf(this.names);
    }
    /** part id → the file that is this version's own, in place of the common part's */
    get partFiles() {
        return VersionDelta.copyOf(this.own);
    }
    get removed() {
        return this.dropped.slice();
    }
    get mountings() {
        return this.fixings.slice();
    }
}
VersionDelta.prototype.identity = null;
VersionDelta.prototype.family = null;
VersionDelta.prototype.made = null;
VersionDelta.prototype.shades = null;
VersionDelta.prototype.tree = null;
VersionDelta.prototype.doors = null;
VersionDelta.prototype.worn = null;
VersionDelta.prototype.offered = null;
VersionDelta.prototype.fixings = null;
VersionDelta.prototype.dropped = null;
VersionDelta.prototype.leaves = null;
VersionDelta.prototype.bounds = null;
VersionDelta.prototype.title = null;
VersionDelta.prototype.shell = null;
VersionDelta.prototype.names = null;
VersionDelta.prototype.of = null;
VersionDelta.prototype.own = null;
VersionDelta.prototype.ready = false;
__m["catalog/domain/VersionDelta"] = VersionDelta;
__registerClass("catalog.domain.VersionDelta", VersionDelta);
})();
// catalog/domain/YearRange.hts
(() => {
/** The years a version was made, the first and the last included. */
class YearRange {
    constructor(first, last) {
        __field(this, "from", 0);
        __field(this, "until", 0);
        first = ((first) | 0);
        last = ((last) | 0);
        if (!YearRange.exist(first, last)) {
            throw new __m["shared/DomainError"]("I8", "years " + first + "-" + last + " are missing or do not increase");
        }
        this.from = ((first) | 0);
        this.until = ((last) | 0);
        Object.freeze(this);
    }
    /** A year missing from the data arrives as 0. */
    static exist(first, last) {
        first = ((first) | 0);
        last = ((last) | 0);
        return first > 0 && last > first;
    }
    get first() {
        return ((this.from) | 0);
    }
    get last() {
        return ((this.until) | 0);
    }
    equals(other) {
        return other != null && other.first == this.from && other.last == this.until;
    }
}
YearRange.prototype.from = 0;
YearRange.prototype.until = 0;
__m["catalog/domain/YearRange"] = YearRange;
__registerClass("catalog.domain.YearRange", YearRange);
})();
// catalog/domain/FactoryPart.hts
(() => {
/** A part only its version may wear: the node it fills and the file it comes from. */
class FactoryPart {
    constructor(node, file, parent = null) {
        __field(this, "filled", null);
        __field(this, "source", null);
        __field(this, "under", null);
        this.filled = node;
        this.source = file;
        this.under = parent;
        Object.freeze(this);
    }
    get node() {
        return this.filled;
    }
    get file() {
        return this.source;
    }
    get parent() {
        return this.under;
    }
}
FactoryPart.prototype.filled = null;
FactoryPart.prototype.source = null;
FactoryPart.prototype.under = null;
__m["catalog/domain/FactoryPart"] = FactoryPart;
__registerClass("catalog.domain.FactoryPart", FactoryPart);
})();
// catalog/domain/Mounting.hts
(() => {
/** How a version fixes a common part while a given bumper is on, or on any of them. */
class Mounting {
    /** the support that stands for every bumper: the part is fixed to a node that never changes */
    static ANY = "any";
    constructor(part, on, point) {
        __field(this, "fixed", null);
        __field(this, "bumper", null);
        __field(this, "at", null);
        this.fixed = part;
        this.bumper = on;
        this.at = point;
        Object.freeze(this);
    }
    get part() {
        return this.fixed;
    }
    get on() {
        return this.bumper;
    }
    get point() {
        return this.at;
    }
}
Mounting.prototype.fixed = null;
Mounting.prototype.bumper = null;
Mounting.prototype.at = null;
__m["catalog/domain/Mounting"] = Mounting;
__registerClass("catalog.domain.Mounting", Mounting);
})();
// catalog/published/AttachmentPoint.hts
(() => {
/** Where a common part is fixed: the support node, and the position and scale relative to it. */
class AttachmentPoint {
    constructor(node, position, scale, turn = 0, piece = null, contacts = null) {
        __field(this, "support", null);
        __field(this, "offset", null);
        __field(this, "size", null);
        __field(this, "rotation", 0);
        __field(this, "chosen", null);
        __field(this, "touching", null);
        turn = ((turn) | 0);
        this.support = node;
        this.offset = position.slice();
        this.size = scale.slice();
        this.rotation = ((turn) | 0);
        this.chosen = piece;
        this.touching = this.copied(contacts);
        Object.freeze(this);
    }
    get node() {
        return this.support;
    }
    get position() {
        return this.offset.slice();
    }
    get scale() {
        return this.size.slice();
    }
    /** Degrees about the vertical axis of the support. */
    get turn() {
        return ((this.rotation) | 0);
    }
    /** Which node of the part file goes here, when the file has more than one; null: the part's own node. */
    get piece() {
        return this.chosen;
    }
    /** Points, in car space, where the part must touch what carries it; measured by `check_fit` (R3.1). */
    get contacts() {
        return this.copied(this.touching);
    }
    copied(points) {
        var out = null, point = null;
        var out = [];
        for (var point of __values(points))
            out.push(point.slice());
        return out;
    }
    equals(other) {
        return other != null && other.node == this.support && other.position.join() == this.offset.join()
            && other.scale.join() == this.size.join() && other.turn == this.rotation && other.piece == this.chosen
            && other.contacts.join(";") == this.touching.join(";");
    }
}
AttachmentPoint.prototype.support = null;
AttachmentPoint.prototype.offset = null;
AttachmentPoint.prototype.size = null;
AttachmentPoint.prototype.rotation = 0;
AttachmentPoint.prototype.chosen = null;
AttachmentPoint.prototype.touching = null;
__m["catalog/published/AttachmentPoint"] = AttachmentPoint;
__registerClass("catalog.published.AttachmentPoint", AttachmentPoint);
})();
// catalog/domain/ICatalogRepository.hts
(() => {
var ICatalogRepository = __interface("ICatalogRepository", []);
__m["catalog/domain/ICatalogRepository"] = ICatalogRepository;
__registerClass("catalog.domain.ICatalogRepository", ICatalogRepository);
})();
// catalog/infrastructure/JsonCatalogRepository.hts
(() => {
/** The catalogue read from assets/parts/common.json, one manifest for each version and one for each car. */
class JsonCatalogRepository {
    /** `read` takes a path of the game and returns a Promise of its text. */
    constructor(read, versionIds, moreCars = null) {
        __field(this, "read", null);
        __field(this, "ids", null);
        __field(this, "more", null);
        __field(this, "reader", new __m["catalog/infrastructure/ManifestReader"]());
        __field(this, "factory", new __m["catalog/domain/CarVersionFactory"]());
        this.read = read;
        this.more = moreCars != null ? moreCars : [];
        this.ids = versionIds;
    }
    load() {
        var texts = null, id = null;
        ;
        var __self = this;
        var texts = [this.read("assets/parts/common.json")];
        for (var id of __values(this.ids))
            texts.push(this.read("assets/versions/" + id + ".json"));
        return Promise.all([Promise.all(texts), this.cars()]).then(function (loaded) {
            var parsed = null, text = null;
            var parsed = [];
            for (var text of __values(loaded[0]))
                parsed.push(JSON.parse(text));
            return __self.catalogOf(parsed.slice(1), parsed[0], loaded[1]);
        });
    }
    /** The parsed manifest of every car the index lists, the standard one first. */
    cars() {
        ;
        var __self = this;
        return this.read("assets/cars/index.json").then(function (index) {
            var texts = null, id = null;
            var texts = [];
            for (var id of __values(JSON.parse(index).cars.concat(__self.more)))
                texts.push(__self.read("assets/cars/" + id + ".json"));
            return Promise.all(texts).then(function (loaded) {
                var parsed = null, text = null;
                var parsed = [];
                for (var text of __values(loaded))
                    parsed.push(JSON.parse(text));
                return parsed;
            });
        });
    }
    /** The aggregate of these parsed manifests and common parts; a tool that only plans a sheet gives no cars. */
    catalogOf(manifests, parts, cars = null) {
        var models = null, car = null, common = null, part = null;
        var models = null;
        if (cars != null) {
            models = [];
            for (var car of __values(cars))
                models.push(this.reader.carOf(car));
        }
        var common = [];
        for (var part of __values(parts))
            common.push(this.reader.partOf(part));
        return new __m["catalog/domain/CarCatalog"](this.resolved(manifests), common, models);
    }
    /** Each parent before its children, whatever the order the manifests came in. */
    resolved(manifests) {
        var made = null, out = null, waiting = null, later = null, data = null, version = null;
        var made = {};
        var out = [];
        var waiting = manifests.slice();
        while (waiting.length) {
            var later = [];
            for (var data of __values(waiting)) {
                if (data.extends && !(("#" + data.extends) in made)) {
                    later.push(data);
                    continue;
                }
                var version = this.versionOf(data, made);
                made["#" + data.id] = version;
                out.push(version);
            }
            if (later.length == waiting.length) {
                throw new __m["shared/DomainError"]("I6", later[0].id + ", extends: the parent is missing or the inheritance goes round");
            }
            waiting = later;
        }
        return out;
    }
    versionOf(data, made) {
        if (!data.extends)
            return this.factory.base(this.reader.deltaOf(data));
        return this.factory.derive(made["#" + data.extends], this.reader.deltaOf(data));
    }
}
JsonCatalogRepository.prototype.read = null;
JsonCatalogRepository.prototype.ids = null;
JsonCatalogRepository.prototype.more = null;
__implements(JsonCatalogRepository, [__m["catalog/domain/ICatalogRepository"]]);
__m["catalog/infrastructure/JsonCatalogRepository"] = JsonCatalogRepository;
__registerClass("catalog.infrastructure.JsonCatalogRepository", JsonCatalogRepository);
})();
// capture/domain/Picture.hts
(() => {
/** A picture of the car: the image and the name of the file it goes to. */
class Picture {
    constructor(data, fileName) {
        __field(this, "image", null);
        __field(this, "named", null);
        this.image = data;
        this.named = fileName;
        Object.freeze(this);
    }
    /**
     * Takes a picture of the view, with the highlight out (P1). Whatever the shot changes is put back, even
     * when it fails (P2).
     */
    static taken(source, fileName) {
        source.clearHighlight();
        try {
            return new Picture(source.shot(), fileName);
        }
        finally {
            source.restore();
        }
    }
    get data() {
        return this.image;
    }
    get fileName() {
        return this.named;
    }
    equals(other) {
        return other != null && other.data == this.image && other.fileName == this.named;
    }
}
Picture.prototype.image = null;
Picture.prototype.named = null;
__m["capture/domain/Picture"] = Picture;
__registerClass("capture.domain.Picture", Picture);
})();
// capture/infrastructure/PictureDelivery.hts
(() => {
/** Hands the picture to the person: the share sheet or a download. */
class PictureDelivery {
    /** done(message) reports what happened; the message is empty when there is nothing to say. */
    static send(picture, done) {
        // sandboxed frames refuse downloads and sharing without telling: the preview is the way there
        if (window.self != window.top) {
            done("");
            return;
        }
        var blob;
        try {
            blob = PictureDelivery.blobOf(picture.data);
        }
        catch (error) {
            done("Couldn't capture the picture. Try again.");
            return;
        }
        try {
            PictureDelivery.deliver(blob, picture.fileName, done);
        }
        catch (refused) {
            done("");
        }
    }
    /** `car`: the id of the model on display. */
    static fileName(car) {
        var now = null;
        var now = new Date();
        return car + "-" + now.getFullYear() + "-" + PictureDelivery.two(now.getMonth() + 1) + "-" + PictureDelivery.two(now.getDate())
            + "-" + PictureDelivery.two(now.getHours()) + PictureDelivery.two(now.getMinutes()) + PictureDelivery.two(now.getSeconds()) + ".png";
    }
    static blobOf(url) {
        var text = null, i = 0;
        var text = window.atob(url.substr(url.indexOf(",") + 1));
        var bytes = window["Uint8Array"];
        var out = new bytes(text.length);
        for (var i = ((0) | 0); i < text.length; (i = ((i + 1) | 0)))
            out[i] = text.charCodeAt(i);
        // reached through window so the .hts loader does not look for a Blob class of its own
        var BlobType = window["Blob"];
        return new BlobType([out], { type: "image/png" });
    }
    static two(value) {
        value = ((value) | 0);
        return value < 10 ? "0" + value : String(value);
    }
    /** Share sheet on touch devices that accept files, plain download everywhere else. */
    static deliver(blob, name, done) {
        var data = null;
        var browser = navigator;
        if (window.matchMedia("(pointer: coarse)").matches && browser.canShare) {
            // reached through window so the .hts loader does not look for a File class of its own
            var FileType = window["File"];
            var data = { files: [new FileType([blob], name, { type: "image/png" })], title: name };
            if (browser.canShare(data)) {
                browser.share(data).then(function () {
                    done("");
                }, function (error) {
                    // AbortError: the person closed the share sheet on purpose
                    if (__am(error, "name") == "AbortError")
                        done("");
                    else
                        PictureDelivery.download(blob, name, done);
                });
                return;
            }
        }
        PictureDelivery.download(blob, name, done);
    }
    static download(blob, name, done) {
        var url = null;
        var link = document.createElement("a");
        var url = URL.createObjectURL(blob);
        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
        done("Picture saved");
    }
}
__m["capture/infrastructure/PictureDelivery"] = PictureDelivery;
__registerClass("capture.infrastructure.PictureDelivery", PictureDelivery);
})();
// capture/infrastructure/PictureDialog.hts
(() => {
/** The picture over the page, so it can be saved by hand anywhere. */
class PictureDialog {
    /** `seeThrough` draws the checkerboard behind the picture. */
    static show(url, seeThrough) {
        PictureDialog.close();
        var overlay = document.createElement("div");
        overlay.id = "snapshot";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-label", "Picture of your car");
        overlay.style.cssText = "position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;"
            + "align-items:center;justify-content:center;gap:12px;padding:16px;background:#0b0d11ee;color:#e8e6df;text-align:center";
        var image = document.createElement("img");
        image.src = url;
        image.alt = "Your Classic 01";
        image.style.cssText = "max-width:100%;max-height:calc(100% - 100px);min-height:0;object-fit:contain;border-radius:8px";
        // the same checkerboard as on screen, so transparency reads as such
        if (seeThrough)
            image.style.background = "repeating-conic-gradient(#2a2e37 0 25%, #383d48 0 50%) 0 0/24px 24px";
        var hint = document.createElement("p");
        hint.textContent = "Press and hold or right-click the image to save";
        hint.style.margin = "0";
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = "Close";
        button.addEventListener("click", function (e) { PictureDialog.close(); });
        overlay.appendChild(image);
        overlay.appendChild(hint);
        overlay.appendChild(button);
        overlay.addEventListener("keydown", function (e) {
            if (__am(e, "key") == "Escape")
                PictureDialog.close();
        });
        document.body.appendChild(overlay);
        button.focus();
    }
    static close() {
        var open = document.getElementById("snapshot");
        if (open)
            open.remove();
    }
}
__m["capture/infrastructure/PictureDialog"] = PictureDialog;
__registerClass("capture.infrastructure.PictureDialog", PictureDialog);
})();
// capture/domain/CutOut.hts
(() => {
/**
 * Cuts the car out of its surroundings, from two photos of it. The view is opaque, so what shows through
 * is what changes between a photo over black and one over white: edges, glass and shadow come out exact,
 * with no halo (P3).
 */
class CutOut {
    /** how close to fully clear or fully solid counts as such: the two photos never agree to the last step */
    static NOISE = ((2) | 0);
    /** Both photos are RGBA pixels, one over black and one over white; returns the pixels with their alpha. */
    static recovered(overBlack, overWhite) {
        var pixels = null, i = 0, alpha = NaN, c = 0;
        var pixels = [];
        for (var i = ((0) | 0); i < overBlack.length; (i = ((i + (4)) | 0))) {
            var alpha = CutOut.alphaAt(overBlack, overWhite, i);
            for (var c = ((0) | 0); c < 3; (c = ((c + 1) | 0))) {
                pixels.push(alpha > 0 ? Math.min(255, Math.round(overBlack[i + c] * 255 / alpha)) : 0);
            }
            pixels.push(Math.round(alpha));
        }
        return pixels;
    }
    static alphaAt(black, white, i) {
        var alpha = NaN;
        i = ((i) | 0);
        var alpha = 255 - (white[i] - black[i] + white[i + 1] - black[i + 1] + white[i + 2] - black[i + 2]) / 3;
        if (alpha < CutOut.NOISE)
            return 0;
        return alpha > 255 - CutOut.NOISE ? 255 : alpha;
    }
}
__m["capture/domain/CutOut"] = CutOut;
__registerClass("capture.domain.CutOut", CutOut);
})();
// catalog/published/AccessoryRule.hts
(() => {
/** What an accessory needs beside it and what it cannot share the car with. */
class AccessoryRule {
    constructor(id, requires, incompatible) {
        __field(this, "ruled", null);
        __field(this, "needed", null);
        __field(this, "refused", null);
        this.ruled = id;
        this.needed = requires.slice();
        this.refused = incompatible.slice();
        Object.freeze(this);
    }
    get id() {
        return this.ruled;
    }
    get requires() {
        return this.needed.slice();
    }
    get incompatible() {
        return this.refused.slice();
    }
    equals(other) {
        return other != null && other.id.equals(this.ruled) && this.names(other.requires) == this.names(this.needed)
            && this.names(other.incompatible) == this.names(this.refused);
    }
    names(ids) {
        var found = null, id = null;
        var found = [];
        for (var id of __values(ids))
            found.push(id.value);
        return found.join();
    }
}
AccessoryRule.prototype.ruled = null;
AccessoryRule.prototype.needed = null;
AccessoryRule.prototype.refused = null;
__m["catalog/published/AccessoryRule"] = AccessoryRule;
__registerClass("catalog.published.AccessoryRule", AccessoryRule);
})();
// catalog/published/Range.hts
(() => {
/** The smallest and the largest value a choice may take, both included. */
class Range {
    constructor(minimum, maximum, step = 1) {
        __field(this, "low", 0);
        __field(this, "high", 0);
        __field(this, "stride", 0);
        minimum = ((minimum) | 0);
        maximum = ((maximum) | 0);
        step = ((step) | 0);
        this.low = ((minimum) | 0);
        this.high = ((maximum) | 0);
        this.stride = ((step) | 0);
        Object.freeze(this);
    }
    get minimum() {
        return ((this.low) | 0);
    }
    get maximum() {
        return ((this.high) | 0);
    }
    get step() {
        return ((this.stride) | 0);
    }
    /** Whether the control, moving from the smallest value by the step, can stop at this value. */
    reaches(value) {
        return this.contains(value) && (value - this.low) % this.stride == 0;
    }
    nearest(value) {
        var steps = NaN;
        var steps = Math.round((Math.max(this.low, Math.min(this.high, value)) - this.low) / this.stride);
        return ((this.low + this.stride * Math.min(steps, this.lastStep())) | 0);
    }
    /** How many whole steps fit between the two ends. */
    lastStep() {
        return ((Math.floor((this.high - this.low) / this.stride)) | 0);
    }
    contains(value) {
        return value >= this.low && value <= this.high;
    }
    /** Refuses a value outside the range, citing the invariant that keeps it inside. */
    demand(value, invariant, what) {
        value = ((value) | 0);
        if (!this.contains(value)) {
            throw new __m["shared/DomainError"](invariant, what + " " + value + " is outside the limits of the version");
        }
    }
    equals(other) {
        return other != null && other.minimum == this.low && other.maximum == this.high && other.step == this.stride;
    }
}
Range.prototype.low = 0;
Range.prototype.high = 0;
Range.prototype.stride = 0;
__m["catalog/published/Range"] = Range;
__registerClass("catalog.published.Range", Range);
})();
// catalog/published/WheelLimits.hts
(() => {
/** How far and in what steps each of the five wheel adjustments goes on a version. */
class WheelLimits {
    constructor(rimSize, profile, tyreWidth, offset, camber) {
        __field(this, "inches", null);
        __field(this, "aspect", null);
        __field(this, "width", null);
        __field(this, "shift", null);
        __field(this, "lean", null);
        this.inches = rimSize;
        this.aspect = profile;
        this.width = tyreWidth;
        this.shift = offset;
        this.lean = camber;
        Object.freeze(this);
    }
    get rimSize() {
        return this.inches;
    }
    get profile() {
        return this.aspect;
    }
    get tyreWidth() {
        return this.width;
    }
    get offset() {
        return this.shift;
    }
    get camber() {
        return this.lean;
    }
    /** The name of the first adjustment the controls cannot stop at; null when all five can be set. */
    unreachable(settings) {
        if (!this.inches.reaches(settings.rimSize))
            return "rimSize";
        if (!this.aspect.reaches(settings.profile))
            return "profile";
        if (!this.width.reaches(settings.tyreWidth))
            return "tyreWidth";
        if (!this.shift.reaches(settings.offset))
            return "offset";
        if (!this.lean.reaches(settings.camber))
            return "camber";
        return null;
    }
    equals(other) {
        return other != null && other.rimSize.equals(this.inches) && other.profile.equals(this.aspect)
            && other.tyreWidth.equals(this.width) && other.offset.equals(this.shift) && other.camber.equals(this.lean);
    }
}
WheelLimits.prototype.inches = null;
WheelLimits.prototype.aspect = null;
WheelLimits.prototype.width = null;
WheelLimits.prototype.shift = null;
WheelLimits.prototype.lean = null;
__m["catalog/published/WheelLimits"] = WheelLimits;
__registerClass("catalog.published.WheelLimits", WheelLimits);
})();
// configuration/domain/PlayerCar.hts
(() => {
/** The car the player put together, always valid for the offer it was born with. */
class PlayerCar {
    constructor(id, offer, choices) {
        __field(this, "named", null);
        __field(this, "offered", null);
        __field(this, "rules", null);
        __field(this, "chosen", null);
        __field(this, "happened", []);
        this.named = id;
        this.offered = offer;
        this.rules = new __m["configuration/domain/CarRules"](offer);
        this.adopt(choices);
    }
    get id() {
        return this.named;
    }
    sameAs(other) {
        return other != null && other.id.equals(this.named);
    }
    get version() {
        return this.offered.id;
    }
    /** The player says which part; the offer says whether it is a wheel or a bumper. */
    swapPart(part) {
        if (this.includes(this.offered.wheels, part))
            this.adopt(this.chosen.changing({ wheels: part }));
        else if (this.includes(this.offered.bumpers, part))
            this.adopt(this.chosen.changing({ bumper: part }));
        else
            throw new __m["shared/DomainError"]("C1", part.value + " is neither a wheel nor a bumper of the version");
    }
    adjustRideHeight(centimetres) {
        centimetres = ((centimetres) | 0);
        this.adopt(this.chosen.changing({ height: centimetres }));
    }
    tintWindows(percent) {
        percent = ((percent) | 0);
        this.adopt(this.chosen.changing({ tint: percent }));
    }
    fitAccessory(part) {
        this.adopt(this.chosen.changing({ accessories: this.fitted().fit(part).ids }));
    }
    removeAccessory(part) {
        this.adopt(this.chosen.changing({ accessories: this.fitted().remove(part).ids }));
    }
    toggleOpening(part) {
        var open = null, each = null;
        var open = [];
        for (var each of __values(this.chosen.open)) {
            if (!each.equals(part))
                open.push(each);
        }
        if (open.length == this.chosen.open.length)
            open.push(part);
        this.adopt(this.chosen.changing({ open: open }));
    }
    /** What is kept is what was asked; what gets applied is up to the assembly. */
    adjustWheels(asked) {
        this.adopt(this.chosen.changing({ rimSize: asked.rimSize, profile: asked.profile, tyreWidth: asked.tyreWidth,
            offset: asked.offset, camber: asked.camber }));
    }
    toggleWhitewall() {
        this.adopt(this.chosen.changing({ whitewall: !this.chosen.whitewall }));
    }
    paintWith(paint) {
        this.adopt(this.chosen.changing({ paint: paint.color, metallic: paint.metallic, paintChosen: paint.chosen }));
    }
    paintRims(color) {
        this.adopt(this.chosen.changing({ rim: color }));
    }
    toggleLights() {
        this.adopt(this.chosen.changing({ lights: !this.chosen.lights }));
    }
    restoreFactory() {
        this.adopt(__m["configuration/domain/FactoryChoices"].of(this.offered));
    }
    /** Chance picks the items, all among what the version offers; what is open and lit stays. */
    surprise(dice) {
        this.adopt(__m["configuration/domain/SurpriseChoices"].of(this.offered, this.chosen, dice));
    }
    choices() {
        return this.chosen;
    }
    /** What happened since the last time it was asked, each thing told only once. */
    pullEvents() {
        var told = null;
        var told = this.happened;
        this.happened = [];
        return told;
    }
    /** The only door to the state: what does not hold is refused and the car stays as it was. */
    adopt(choices) {
        var before = null;
        this.rules.demand(choices);
        var before = this.chosen != null ? this.fitted() : null;
        this.chosen = choices;
        /* a car being born has changed nothing: there is nothing to tell */
        if (before != null && !before.equals(this.fitted()))
            this.happened.push(new __m["configuration/domain/AccessoriesChanged"](this.named, this.chosen.accessories));
    }
    fitted() {
        return new __m["configuration/domain/AccessorySet"](this.rules.accessories, this.chosen.accessories);
    }
    includes(ids, wanted) {
        return __m["configuration/domain/CompatibleAccessories"].includes(ids, wanted);
    }
}
PlayerCar.prototype.named = null;
PlayerCar.prototype.offered = null;
PlayerCar.prototype.rules = null;
PlayerCar.prototype.chosen = null;
__m["configuration/domain/PlayerCar"] = PlayerCar;
__registerClass("configuration.domain.PlayerCar", PlayerCar);
})();
// shared/Color.hts
(() => {
/** A 24 bit colour of the car. */
class Color {
    constructor(rgb) {
        __field(this, "value", 0);
        rgb = ((rgb) >>> 0);
        this.value = ((rgb) >>> 0);
        Object.freeze(this);
    }
    get rgb() {
        return ((this.value) >>> 0);
    }
    equals(other) {
        return other != null && other.rgb == this.value;
    }
}
Color.prototype.value = 0;
__m["shared/Color"] = Color;
__registerClass("shared.Color", Color);
})();
// configuration/domain/FactoryChoices.hts
(() => {
/** The items of a car as the version leaves the factory. */
class FactoryChoices {
    /** The manifest of a version does not state these two: they are the ones the game starts with. */
    static RIM = ((0xdcd8c6) >>> 0);
    static TINT = ((20) | 0);
    static of(offer) {
        var wheels = null;
        var wheels = offer.wheelSettings;
        return new __m["configuration/published/CarChoices"]({ paint: offer.palette.colors[0], metallic: false, paintChosen: false, rim: new __m["shared/Color"](FactoryChoices.RIM),
            wheels: offer.factoryWheels, bumper: offer.factoryBumpers, height: offer.factoryHeight,
            tint: offer.tint.nearest(FactoryChoices.TINT), rimSize: wheels.rimSize, profile: wheels.profile,
            tyreWidth: wheels.tyreWidth, offset: wheels.offset, camber: wheels.camber, whitewall: offer.whitewall,
            lights: false, accessories: [], open: [] });
    }
}
__m["configuration/domain/FactoryChoices"] = FactoryChoices;
__registerClass("configuration.domain.FactoryChoices", FactoryChoices);
})();
// configuration/domain/Adaptation.hts
(() => {
/** What taking choices to another version gives: the new car and what did not fit it. */
class Adaptation {
    constructor(car, leftOut) {
        __field(this, "made", null);
        __field(this, "lost", null);
        this.made = car;
        this.lost = leftOut.slice();
        Object.freeze(this);
    }
    get car() {
        return this.made;
    }
    get leftOut() {
        return this.lost.slice();
    }
    /** Nothing was left out. */
    get exact() {
        return this.lost.length == 0;
    }
}
Adaptation.prototype.made = null;
Adaptation.prototype.lost = null;
__m["configuration/domain/Adaptation"] = Adaptation;
__registerClass("configuration.domain.Adaptation", Adaptation);
})();
// configuration/domain/ChoiceAdjustment.hts
(() => {
/**
 * What fits a version: the wanted choices as the version can take them, and what was left out. A part
 * that is not offered gives way to the factory one, a value outside the limits to the nearest allowed.
 */
class ChoiceAdjustment {
    constructor(offer, wanted) {
        __field(this, "accepted", null);
        __field(this, "lost", []);
        var limits = null, changes = null;
        var limits = offer.wheelLimits;
        var changes = { wheels: this.part("wheels", wanted.wheels, offer.wheels, offer.factoryWheels),
            bumper: this.part("bumper", wanted.bumper, offer.bumpers, offer.factoryBumpers),
            accessories: this.fitted(offer, wanted.accessories),
            /* a colour the player did not pick and a door the version lacks were no choice: nothing is lost */
            paint: wanted.paintChosen ? wanted.paint : offer.palette.colors[0],
            open: this.among(offer.openings, wanted.open) };
        changes.height = this.value("height", wanted.height, offer.height);
        changes.tint = this.value("tint", wanted.tint, offer.tint);
        changes.rimSize = this.value("rimSize", wanted.rimSize, limits.rimSize);
        changes.profile = this.value("profile", wanted.profile, limits.profile);
        changes.tyreWidth = this.value("tyreWidth", wanted.tyreWidth, limits.tyreWidth);
        changes.offset = this.value("offset", wanted.offset, limits.offset);
        changes.camber = this.value("camber", wanted.camber, limits.camber);
        this.accepted = wanted.changing(changes);
        Object.freeze(this);
    }
    get fitting() {
        return this.accepted;
    }
    get leftOut() {
        return this.lost.slice();
    }
    part(item, wanted, offered, factory) {
        if (__m["configuration/domain/CompatibleAccessories"].includes(offered, wanted))
            return wanted;
        this.lost.push(new __m["configuration/domain/LeftOutChoice"](item, wanted.value, factory.value));
        return factory;
    }
    value(item, wanted, limits) {
        var nearest = 0;
        wanted = ((wanted) | 0);
        if (limits.contains(wanted))
            return ((wanted) | 0);
        var nearest = ((limits.nearest(wanted)) | 0);
        this.lost.push(new __m["configuration/domain/LeftOutChoice"](item, String(wanted), String(nearest)));
        return ((nearest) | 0);
    }
    /** The wanted accessories the version offers, each fitted as the player would: what it requires comes too. */
    fitted(offer, wanted) {
        var set = null, ruled = null, rule = null, tried = null, id = null, asked = null, kept = null, each = null, brought = null;
        var set = new __m["configuration/domain/AccessorySet"](new __m["configuration/domain/CompatibleAccessories"](offer.accessories));
        var ruled = [];
        for (var rule of __values(offer.accessories))
            ruled.push(rule.id);
        var tried = this.among(ruled, wanted);
        for (var id of __values(tried))
            set = set.fit(id);
        for (var asked of __values(wanted)) {
            if (!set.contains(asked))
                this.lost.push(new __m["configuration/domain/LeftOutChoice"]("accessory", asked.value, null));
        }
        /* in the order they were asked, then what they brought: a car read twice lists them the same way */
        var kept = [];
        for (var each of __values(tried)) {
            if (set.contains(each))
                kept.push(each);
        }
        for (var brought of __values(set.ids)) {
            if (!__m["configuration/domain/CompatibleAccessories"].includes(kept, brought))
                kept.push(brought);
        }
        return kept;
    }
    /** The wanted ids the version has, each one once. */
    among(offered, wanted) {
        var found = null, id = null;
        var found = [];
        for (var id of __values(wanted)) {
            if (__m["configuration/domain/CompatibleAccessories"].includes(offered, id) && !__m["configuration/domain/CompatibleAccessories"].includes(found, id))
                found.push(id);
        }
        return found;
    }
}
ChoiceAdjustment.prototype.accepted = null;
__m["configuration/domain/ChoiceAdjustment"] = ChoiceAdjustment;
__registerClass("configuration.domain.ChoiceAdjustment", ChoiceAdjustment);
})();
// configuration/infrastructure/CarRecord.hts
(() => {
/** A car as it is written down; PlayerCarFactory.restored reads it back. */
class CarRecord {
    static of(car) {
        var choices = null;
        var choices = car.choices();
        return { version: car.version.value, paint: choices.paint.rgb, paintChosen: choices.paintChosen,
            metallic: choices.metallic, rim: choices.rim.rgb, wheels: choices.wheels.value, bumper: choices.bumper.value,
            height: choices.height, tint: choices.tint, lights: choices.lights, rimSize: choices.rimSize,
            profile: choices.profile, tyreWidth: choices.tyreWidth, offset: choices.offset, camber: choices.camber,
            whitewall: choices.whitewall, accessories: CarRecord.names(choices.accessories), open: CarRecord.names(choices.open) };
    }
    static names(ids) {
        var found = null, id = null;
        var found = [];
        for (var id of __values(ids))
            found.push(id.value);
        return found;
    }
}
__m["configuration/infrastructure/CarRecord"] = CarRecord;
__registerClass("configuration.infrastructure.CarRecord", CarRecord);
})();
// configuration/infrastructure/MigratedSetup.hts
(() => {
/** What the old save gives: the data of the first car and, apart, what now belongs to the showroom. */
class MigratedSetup {
    constructor(car, environment, turntable) {
        __field(this, "data", null);
        __field(this, "place", null);
        __field(this, "spinning", false);
        this.data = car;
        this.place = environment;
        this.spinning = turntable;
        Object.freeze(this);
    }
    get car() {
        return this.data;
    }
    /** Null when the old save did not say. */
    get environment() {
        return this.place;
    }
    get turntable() {
        return this.spinning;
    }
}
MigratedSetup.prototype.data = null;
MigratedSetup.prototype.place = null;
MigratedSetup.prototype.spinning = false;
__m["configuration/infrastructure/MigratedSetup"] = MigratedSetup;
__registerClass("configuration.infrastructure.MigratedSetup", MigratedSetup);
})();
// garage/domain/Garage.hts
(() => {
/** The aggregate that keeps items, by their ids, in numbered slots. */
class Garage {
    constructor(capacity, stored = null) {
        __field(this, "slots", 0);
        __field(this, "held", []);
        var item = null;
        capacity = ((capacity) | 0);
        this.slots = ((capacity) | 0);
        if (stored == null)
            return;
        if (stored.length > capacity)
            throw new __m["shared/DomainError"]("G3", stored.length + " items for " + capacity + " slots");
        for (var item of __values(stored)) {
            this.demandNew(item.id);
            if (item.slot < 1 || item.slot > capacity || this.taken(item.slot)) {
                throw new __m["shared/DomainError"]("G2", "slot " + item.slot + " cannot keep " + item.id.value);
            }
            this.demandFree(item.label);
            this.held.push(item);
        }
    }
    /** Keeps the item in the first free slot and answers its number. */
    store(id, label) {
        var slot = 0;
        this.demandNew(id);
        var slot = ((this.firstFree()) | 0);
        if (slot == 0)
            throw new __m["shared/DomainError"]("G3", "no free slot for " + id.value);
        this.demandFree(label);
        this.held.push(new __m["garage/domain/StoredItem"](id, label, slot, true));
        return ((slot) | 0);
    }
    /** The incoming item takes the slot and the label of the one that leaves. */
    replace(out, incoming) {
        var at = 0, old = null;
        var at = ((this.kept(out)) | 0);
        this.demandNew(incoming);
        var old = this.held[at];
        this.held[at] = new __m["garage/domain/StoredItem"](incoming, old.label, old.slot, old.suggested);
    }
    /** The player names a kept item: the label becomes a choice. */
    relabel(id, label) {
        this.put(this.kept(id), label, false);
    }
    /** A proposal of a label; false: the label was chosen and stays. */
    suggest(id, label) {
        var at = 0;
        var at = ((this.kept(id)) | 0);
        if (!this.held[at].suggested)
            return false;
        this.put(at, label, true);
        return true;
    }
    /** Frees the slot; nothing else moves. */
    remove(id) {
        this.held.splice(this.kept(id), 1);
    }
    /** How many slots are empty. */
    get free() {
        return ((this.slots - this.held.length) | 0);
    }
    has(id) {
        return this.indexOf(id) >= 0;
    }
    /** Whether nobody uses this label. */
    isFree(label) {
        return !this.labelled(label, null);
    }
    /** A frozen copy, by slot. */
    items() {
        var copy = null;
        var copy = __sort(this.held.slice(), __bm(Garage, "bySlot"));
        Object.freeze(copy);
        return copy;
    }
    static bySlot(a, b) {
        return a.slot - b.slot;
    }
    /** The same item in the same slot, with this label. */
    put(at, label, proposed) {
        var old = null;
        at = ((at) | 0);
        var old = this.held[at];
        this.demandFree(label, old.id);
        this.held[at] = new __m["garage/domain/StoredItem"](old.id, label, old.slot, proposed);
    }
    demandFree(label, owner = null) {
        if (this.labelled(label, owner))
            throw new __m["shared/DomainError"]("G6", "the label " + label.text + " is in use");
    }
    /** Whether an item other than the owner has this label. */
    labelled(label, owner) {
        var item = null;
        for (var item of __values(this.held)) {
            if (!item.id.equals(owner) && item.label.equals(label))
                return true;
        }
        return false;
    }
    indexOf(id) {
        var i = 0;
        for (var i = ((0) | 0); i < this.held.length; (i = ((i + 1) | 0))) {
            if (this.held[i].id.equals(id))
                return ((i) | 0);
        }
        return ((-1) | 0);
    }
    /** Where the item is; refuses one that is not kept. */
    kept(id) {
        var at = 0;
        var at = ((this.indexOf(id)) | 0);
        if (at < 0)
            throw new __m["shared/DomainError"]("G5", id.value + " is not kept");
        return ((at) | 0);
    }
    demandNew(id) {
        if (this.has(id))
            throw new __m["shared/DomainError"]("G1", id.value + " is already kept");
    }
    /** 0: every slot is taken. */
    firstFree() {
        var slot = 0;
        for (var slot = ((1) | 0); slot <= this.slots; (slot = ((slot + 1) | 0))) {
            if (!this.taken(slot))
                return ((slot) | 0);
        }
        return ((0) | 0);
    }
    taken(slot) {
        var item = null;
        slot = ((slot) | 0);
        for (var item of __values(this.held)) {
            if (item.slot == slot)
                return true;
        }
        return false;
    }
}
Garage.prototype.slots = 0;
__m["garage/domain/Garage"] = Garage;
__registerClass("garage.domain.Garage", Garage);
})();
// garage/domain/ItemId.hts
(() => {
/** The opaque name of something kept in the garage: a value, compared by what it says. */
class ItemId {
    constructor(value) {
        __field(this, "name", null);
        this.name = value;
        Object.freeze(this);
    }
    get value() {
        return this.name;
    }
    equals(other) {
        return other != null && other.value == this.name;
    }
}
ItemId.prototype.name = null;
__m["garage/domain/ItemId"] = ItemId;
__registerClass("garage.domain.ItemId", ItemId);
})();
// garage/domain/Label.hts
(() => {
/** What the player calls a kept item: a value, cleaned when it is born. */
class Label {
    static LONGEST = ((24) | 0);
    constructor(text) {
        __field(this, "written", null);
        this.written = text.replace(/\s+/g, " ").replace(/^ | $/g, "");
        if (this.written.length < 1 || this.written.length > Label.LONGEST) {
            throw new __m["shared/DomainError"]("G4", "a label of " + this.written.length + " characters");
        }
        Object.freeze(this);
    }
    get text() {
        return this.written;
    }
    /** The same label, whatever the capitals; an accent makes another one. */
    equals(other) {
        return other != null && other.text.toLowerCase() == this.written.toLowerCase();
    }
}
Label.prototype.written = null;
__m["garage/domain/Label"] = Label;
__registerClass("garage.domain.Label", Label);
})();
// garage/domain/StoredItem.hts
(() => {
/** What holds a slot: known by its id; the label may differ later, the slot never does. */
class StoredItem {
    constructor(id, label, slot, suggested) {
        __field(this, "identity", null);
        __field(this, "tag", null);
        __field(this, "place", 0);
        __field(this, "proposed", false);
        slot = ((slot) | 0);
        this.identity = id;
        this.tag = label;
        this.place = ((slot) | 0);
        this.proposed = suggested;
        Object.freeze(this);
    }
    get id() {
        return this.identity;
    }
    get label() {
        return this.tag;
    }
    get slot() {
        return ((this.place) | 0);
    }
    /** Whether the label is a proposal nobody has chosen. */
    get suggested() {
        return this.proposed;
    }
}
StoredItem.prototype.identity = null;
StoredItem.prototype.tag = null;
StoredItem.prototype.place = 0;
StoredItem.prototype.proposed = false;
__m["garage/domain/StoredItem"] = StoredItem;
__registerClass("garage.domain.StoredItem", StoredItem);
})();
// scene/infrastructure/PaintedSky.hts
(() => {
/** The skies painted by the game itself: nothing to download. */
class PaintedSky {
    static SIZE = ((256) | 0);
    /** The reflections of six faces, in the order px, nx, py, ny, pz, nz. */
    cube(faces) {
        return new EnvironmentMap(faces[0], faces[1], faces[2], faces[3], faces[4], faces[5]);
    }
    /** Paints the six faces of a synthetic sky by looking up the colour seen in each direction. */
    paint(id) {
        var faces = null, side = 0, data = null, j = 0, i = 0, u = NaN, v = NaN, x = NaN, y = NaN, z = NaN, length = NaN, up = NaN, turn = NaN;
        var faces = [];
        for (var side = ((0) | 0); side < 6; (side = ((side + 1) | 0))) {
            var data = new BitmapData(PaintedSky.SIZE, PaintedSky.SIZE, false, 0);
            data.lock();
            for (var j = ((0) | 0); j < PaintedSky.SIZE; (j = ((j + 1) | 0))) {
                for (var i = ((0) | 0); i < PaintedSky.SIZE; (i = ((i + 1) | 0))) {
                    var u = (i + 0.5) / PaintedSky.SIZE * 2 - 1;
                    var v = (j + 0.5) / PaintedSky.SIZE * 2 - 1;
                    var x = side == 0 ? 1 : side == 1 ? -1 : side == 5 ? -u : u;
                    var y = side == 2 ? 1 : side == 3 ? -1 : -v;
                    var z = side == 0 ? -u : side == 1 ? u : side == 2 ? v : side == 3 ? -v : side == 4 ? 1 : -1;
                    var length = Math.sqrt(x * x + y * y + z * z);
                    // height above the horizon and compass angle of this direction, both in degrees
                    var up = Math.asin(y / length) * 180 / Math.PI;
                    var turn = Math.atan2(x, -z) * 180 / Math.PI;
                    data.setPixel32(i, j, 0xff000000 + this.sky(id, up, turn));
                }
            }
            data.unlock();
            faces.push(data);
        }
        return this.cube(faces);
    }
    sky(id, up, turn) {
        var color = 0, far = NaN, at = NaN;
        var color;
        if (id == "sunset") {
            // the ground still glows near the horizon, then falls into shade
            if (up < 0)
                return ((up > -8 ? this.blend(0xf09a62, 0x9a5244, -up / 8) : this.blend(0x9a5244, 0x2a1a1d, (-up - 8) / 28)) >>> 0);
            color = ((up < 14 ? this.blend(0xffb265, 0xd9667a, up / 14) : this.blend(0xd9667a, 0x2a2f63, (up - 14) / 40)) >>> 0);
            // low sun with a wide warm halo
            var far = Math.sqrt(this.apart(turn, 115) * this.apart(turn, 115) + (up - 9) * (up - 9));
            color = ((this.blend(color, 0xffc56a, (1 - far / 45) * 0.9)) >>> 0);
            return ((this.blend(color, 0xfff5d8, (8 - far) / 2)) >>> 0);
        }
        if (id == "night") {
            color = ((up < 0 ? this.blend(0x151d2e, 0x05070b, -up / 25) : this.blend(0x1d2b47, 0x04060d, up / 40)) >>> 0);
            // cold light tubes around the lot, for crisp reflections on the paint
            for (var at of __values([-150, -75, 15, 100]))
                color = ((this.blend(color, 0xb9d6ff, this.box(turn, up, at, 31, 4, 15))) >>> 0);
            return ((this.blend(color, 0xdbe9ff, this.box(turn, up, 60, 74, 40, 5))) >>> 0);
        }
        // white cyclorama: seamless floor and wall, grey flags to shape the reflections, two softboxes
        color = ((up < 0 ? this.blend(0xe4e4e1, 0xbdbebc, -up / 60) : this.blend(0xe4e4e1, 0xf4f4f2, up / 30)) >>> 0);
        color = ((this.blend(color, 0x6f737a, this.box(turn, up, 105, 14, 14, 15) * 0.85)) >>> 0);
        color = ((this.blend(color, 0x6f737a, this.box(turn, up, -105, 14, 14, 15) * 0.85)) >>> 0);
        color = ((this.blend(color, 0xffffff, this.box(turn, up, -40, 42, 24, 14))) >>> 0);
        return ((this.blend(color, 0xffffff, this.box(turn, up, 140, 42, 24, 14))) >>> 0);
    }
    /** Soft-edged rectangle on the sky: 1 inside, 0 outside. */
    box(turn, up, atTurn, atUp, halfWide, halfHigh) {
        var outside = NaN;
        var outside = Math.max(Math.abs(this.apart(turn, atTurn)) - halfWide, Math.abs(up - atUp) - halfHigh);
        return Math.max(0, Math.min(1, 1 - outside / 3));
    }
    apart(a, b) {
        return ((a - b) % 360 + 540) % 360 - 180;
    }
    blend(a, b, t) {
        var r = 0, g = 0, bl = 0;
        a = ((a) >>> 0);
        b = ((b) >>> 0);
        if (t <= 0)
            return ((a) >>> 0);
        if (t > 1)
            t = 1;
        var r = ((((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t) | 0);
        var g = ((((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t) | 0);
        var bl = (((a & 255) + ((b & 255) - (a & 255)) * t) | 0);
        return (((r << 16) | (g << 8) | bl) >>> 0);
    }
}
__m["scene/infrastructure/PaintedSky"] = PaintedSky;
__registerClass("scene.infrastructure.PaintedSky", PaintedSky);
})();
// scene/domain/OwnerName.hts
(() => {
/** What the owner of the showroom is called: a value, with no account behind it. */
class OwnerName {
    static LONGEST = ((24) | 0);
    constructor(text) {
        __field(this, "written", null);
        this.written = text.replace(/^\s+|\s+$/g, "");
        if (this.written.length < 1 || this.written.length > OwnerName.LONGEST) {
            throw new __m["shared/DomainError"]("A6", "an owner name of " + this.written.length + " characters");
        }
        Object.freeze(this);
    }
    get text() {
        return this.written;
    }
    equals(other) {
        return other != null && other.text == this.written;
    }
}
OwnerName.prototype.written = null;
__m["scene/domain/OwnerName"] = OwnerName;
__registerClass("scene.domain.OwnerName", OwnerName);
})();
// scene/domain/Showroom.hts
(() => {
/** Where the owner shows a car: the environment on screen and the one asked for. */
class Showroom {
    /** painted by the game itself: there is nothing to download, so it cannot fail (A2) */
    static ALWAYS_AVAILABLE = new __m["shared/EnvironmentId"]("white_studio");
    constructor(owner, displayed, offer, environment, turntable) {
        __field(this, "holder", null);
        __field(this, "car", null);
        __field(this, "spinning", false);
        __field(this, "onScreen", null);
        __field(this, "asked", null);
        __field(this, "there", null);
        __field(this, "happened", []);
        this.nameOwner(owner);
        this.display(displayed);
        this.spinning = turntable;
        this.there = offer;
        this.onScreen = Showroom.ALWAYS_AVAILABLE;
        this.request(environment);
    }
    get owner() {
        return this.holder;
    }
    get displayed() {
        return this.car;
    }
    /** Whether the car on display turns by itself. */
    get turntable() {
        return this.spinning;
    }
    /** Trades the car on display for another: there is never none (A5). */
    display(other) {
        if (other == null)
            throw new __m["shared/DomainError"]("A5", "a showroom always has a car on display");
        /* a showroom being born has changed nothing: there is nothing to tell */
        if (this.car != null && !this.car.equals(other))
            this.happened.push(new __m["scene/published/DisplayedCarChanged"](this.car, other));
        this.car = other;
    }
    toggleTurntable() {
        this.spinning = !this.spinning;
    }
    nameOwner(owner) {
        if (owner == null)
            throw new __m["shared/DomainError"]("A6", "a showroom always has an owner");
        this.holder = owner;
    }
    get shown() {
        return this.onScreen;
    }
    get requested() {
        return this.asked;
    }
    request(id) {
        this.asked = this.there.choose(id);
        if (Showroom.ALWAYS_AVAILABLE.equals(this.asked))
            this.onScreen = this.asked;
    }
    /** What happened since the last time it was asked, each thing told only once. */
    pullEvents() {
        var told = null;
        var told = this.happened;
        this.happened = [];
        return told;
    }
    /** The environment finished loading: it takes the screen, unless another one was asked for since. */
    arrived(id) {
        if (!this.isAwaited(id))
            return false;
        this.onScreen = id;
        return true;
    }
    /** The environment could not be loaded: returns what stays on screen (A1). */
    failed(id) {
        if (this.isAwaited(id))
            this.asked = this.onScreen;
        return this.onScreen;
    }
    /** Only the last request counts: the answer to an older one comes too late. */
    isAwaited(id) {
        return this.asked.equals(id);
    }
}
Showroom.prototype.holder = null;
Showroom.prototype.car = null;
Showroom.prototype.spinning = false;
Showroom.prototype.onScreen = null;
Showroom.prototype.asked = null;
Showroom.prototype.there = null;
__m["scene/domain/Showroom"] = Showroom;
__registerClass("scene.domain.Showroom", Showroom);
})();
// scene/published/IShowroomLighting.hts
(() => {
var IShowroomLighting = __interface("IShowroomLighting", []);
__m["scene/published/IShowroomLighting"] = IShowroomLighting;
__registerClass("scene.published.IShowroomLighting", IShowroomLighting);
})();
// scene/infrastructure/Studio.hts
(() => {
/** Platform and soft shadows under the car. */
class Studio {
    constructor(scene, turntable) {
        __field(this, "platform", null);
        __field(this, "material", null);
        __field(this, "sunShadow", null);
        __field(this, "contactShadow", null);
        __field(this, "shade", null);
        var soft = null;
        this.material = new ColorMaterial(0x3a3e47);
        this.material.specular = 0.08;
        this.platform = Studio.add(turntable, new Mesh(new CylinderGeometry(2.75, 2.85, 0.08, 72), this.material), -0.041);
        var soft = Studio.softShadow(256);
        this.contactShadow = Studio.add(turntable, new Mesh(new PlaneGeometry(2.3, 5.0), this.shadowMaterial(soft)), 0.006);
        this.shade = this.shadowMaterial(soft);
        this.sunShadow = Studio.add(scene, new Mesh(new PlaneGeometry(2.6, 5.2), this.shade), 0.004);
        this.sunShadow.visible = false;
    }
    /** light: direction the sunlight travels; strength 0..1 (0 hides the cast shadow). */
    cast(x, y, z, strength) {
        var flat = NaN, reach = NaN;
        this.sunShadow.visible = strength > 0;
        // as far as a point 0.7 up would land, without letting the shadow leave the car
        var flat = Math.sqrt(x * x + z * z);
        var reach = flat > 0 ? Math.min(1.1, 0.7 * flat / -y) / flat : 0;
        this.sunShadow.x = x * reach;
        this.sunShadow.z = z * reach;
        this.shade.alpha = strength * 0.8;
    }
    shadowMaterial(data) {
        var shadow = null;
        var shadow = new TextureMaterial(data, 0x000000);
        shadow.alphaBlending = true;
        shadow.repeat = false;
        shadow.specular = 0;
        shadow.doubleSided = true;
        return shadow;
    }
    static add(parent, mesh, y) {
        mesh.y = y;
        mesh.mouseEnabled = false;
        parent.addChild(mesh);
        return mesh;
    }
    static softShadow(size) {
        var data = null, y = 0, x = 0, a = NaN, b = NaN, d = NaN, alpha = NaN;
        size = ((size) | 0);
        var data = new BitmapData(size, size, true, 0);
        data.lock();
        for (var y = ((0) | 0); y < size; (y = ((y + 1) | 0))) {
            for (var x = ((0) | 0); x < size; (x = ((x + 1) | 0))) {
                var a = Math.abs(x / (size - 1) * 2 - 1);
                var b = Math.abs(y / (size - 1) * 2 - 1);
                var d = Math.pow(Math.pow(a, 3) + Math.pow(b, 3), 1 / 3);
                var alpha = Math.max(0, Math.min(1, (1 - d) / 0.55)) * 0.85;
                data.setPixel32(x, y, uint(alpha * 255) * 0x1000000);
            }
        }
        data.unlock();
        return data;
    }
}
Studio.prototype.platform = null;
Studio.prototype.material = null;
Studio.prototype.sunShadow = null;
Studio.prototype.contactShadow = null;
Studio.prototype.shade = null;
__m["scene/infrastructure/Studio"] = Studio;
__registerClass("scene.infrastructure.Studio", Studio);
})();
// scene/infrastructure/PanoramaBackdrop.hts
(() => {
/**
 * What fills the screen behind the car, drawn as one full-screen quad at the far depth:
 * a panorama seen at infinity with the place's own tiled ground in front of it (so the car
 * stands on something sharp), the checkerboard that means "no background", or a flat colour
 * used to cut the car out.
 */
class PanoramaBackdrop extends Material {
    static PANORAMA = ((0) | 0);
    static CHECKER = ((1) | 0);
    static SOLID = ((2) | 0);
    /** vc12, vc13: screen right and up scaled to the field of view; vc14: forward.
     * The renderer writes the mesh matrices over vc0..vc11 after _bind, hence the high registers.
     */
    static VERTEX = "attribute vec3 va0;\n"
        + "uniform vec4 vc[15];\n"
        + "varying vec3 vRay;\n"
        + "void main() {\n"
        + "  vRay = va0.x * vc[12].xyz + va0.z * vc[13].xyz + vc[14].xyz;\n"
        + "  gl_Position = vec4(va0.x, va0.z, 0.99999, 1.0);\n"
        + "}\n";
    /** fc0: camera and mode. fc1: panorama turn, checker size or grey level, ground tile in metres,
     * panorama lift in radians. fc2: metres where the own ground starts and ends fading. */
    static FRAGMENT = "precision highp float;\n"
        + "uniform vec4 fc[3];\n"
        + "uniform sampler2D fs0;\n"
        + "uniform sampler2D fs1;\n"
        + "varying vec3 vRay;\n"
        + "void main() {\n"
        + "  if (fc[0].w > 1.5) { gl_FragColor = vec4(vec3(fc[1].y), 1.0); return; }\n"
        + "  if (fc[0].w > 0.5) {\n"
        + "    vec2 cell = floor(gl_FragCoord.xy / fc[1].y);\n"
        + "    float odd = mod(cell.x + cell.y, 2.0);\n"
        + "    gl_FragColor = vec4(mix(vec3(0.165, 0.180, 0.216), vec3(0.220, 0.239, 0.282), odd), 1.0); return;\n"
        + "  }\n"
        + "  vec3 ray = normalize(vRay);\n"
        // the photo is infinitely far: looked up by direction alone, it can never bend or fold
        + "  float u = fract(0.5 + atan(ray.x, -ray.z) / 6.28318531 + fc[1].x);\n"
        // lifted, the photo shows what it has just below its horizon above the edge of the own ground
        + "  float v = clamp(0.5 - (asin(clamp(ray.y, -1.0, 1.0)) - fc[1].w) / 3.14159265, 0.0, 1.0);\n"
        + "  vec3 colour = texture2D(fs0, vec2(u, v)).rgb;\n"
        // the ground is a real plane at y = 0 around the car, fading into the photo farther out
        + "  vec2 at = fc[0].xz - ray.xz * fc[0].y / min(ray.y, -0.008);\n"
        + "  vec2 turned = mat2(0.8, 0.6, -0.6, 0.8) * at;\n"
        // two copies of the tile, at an angle, swapped in broad patches so no repeat shows
        + "  vec3 one = texture2D(fs1, at / fc[1].z).rgb;\n"
        + "  vec3 two = texture2D(fs1, turned / (fc[1].z * 1.37) + 0.37).rgb;\n"
        + "  float patches = sin(turned.x * 0.71 + sin(turned.y * 0.53)) * sin(turned.y * 0.83 + sin(at.x * 0.47));\n"
        + "  vec3 soil = mix(one, two, smoothstep(-0.35, 0.35, patches));\n"
        // the edge of the own ground is wide and ragged, never a ruled line across the screen
        + "  float edge = length(at) + 2.5 * patches;\n"
        + "  float own = max(1.0 - smoothstep(fc[2].x, fc[2].y, edge), smoothstep(0.12, 0.26, -ray.y));\n"
        + "  own *= smoothstep(0.004, 0.025, -ray.y);\n"
        + "  soil *= 1.0 + 0.05 * sin(at.x * 0.23 + 1.7 * sin(at.y * 0.19)) + 0.03 * patches;\n"
        + "  gl_FragColor = vec4(mix(colour, soil, own), 1.0);\n"
        + "}\n";
    solid(grey) {
        this.mode = ((PanoramaBackdrop.SOLID) | 0);
        this.level = grey;
    }
    checker() {
        this.mode = ((PanoramaBackdrop.CHECKER) | 0);
    }
    constructor() {
        super();
        __field(this, "mode", ((PanoramaBackdrop.CHECKER) | 0));
        __field(this, "turn", 0);
        __field(this, "tile", 3);
        __field(this, "lift", 0);
        __field(this, "near", 8.5);
        __field(this, "far", 24);
        __field(this, "level", 0);
        __field(this, "camera", void 0);
        __field(this, "view", void 0);
        __field(this, "image", void 0);
        __field(this, "context3D", void 0);
        __field(this, "program", void 0);
        __field(this, "soilImage", void 0);
        __field(this, "texture", void 0);
        __field(this, "uploaded", void 0);
        __field(this, "soil", void 0);
        __field(this, "soilUploaded", void 0);
        this.doubleSided = true;
    }
    /** The equirectangular picture of the current place (null for none). */
    set panorama(value) {
        this.image = value;
    }
    /** The tiled picture of its ground (square, power of two). */
    set ground(value) {
        this.soilImage = value;
    }
    /** Required by Material; this one compiles its own GLSL in _bind instead of AGAL. */
    _sources() {
        return null;
    }
    _bind(context, env) {
        var across = NaN, up = NaN, last = NaN;
        if (context != this.context3D) {
            this.context3D = context;
            this.program = context.createProgram();
            this.program.uploadGLSL(PanoramaBackdrop.VERTEX, PanoramaBackdrop.FRAGMENT);
            this.texture = null;
            this.soil = null;
        }
        var wanted = this.mode == PanoramaBackdrop.PANORAMA && this.image ? this.image : null;
        if (!this.texture || (wanted && this.uploaded != wanted)) {
            this.texture = this.upload(this.texture, wanted);
            this.uploaded = wanted;
        }
        var floor = this.mode == PanoramaBackdrop.PANORAMA && this.soilImage ? this.soilImage : null;
        if (!this.soil || (floor && this.soilUploaded != floor)) {
            this.soil = this.upload(this.soil, floor);
            this.soilUploaded = floor;
        }
        context.setProgram(this.program);
        // rows of the view-projection: x = right / tan, y = up / tan, w = forward
        var m = this.camera.viewProjection(this.view.width / this.view.height).rawData;
        var across = m[0] * m[0] + m[4] * m[4] + m[8] * m[8];
        var up = m[1] * m[1] + m[5] * m[5] + m[9] * m[9];
        context.setProgramConstantsFromVector("vertex", 12, [m[0] / across, m[4] / across, m[8] / across, 0,
            m[1] / up, m[5] / up, m[9] / up, 0, m[3], m[7], m[11], 0]);
        var eye = __am(env, "cameraPosition");
        var last = this.mode == PanoramaBackdrop.SOLID ? this.level : Math.round(12 * (window.devicePixelRatio || 1));
        context.setProgramConstantsFromVector("fragment", 0, [__am(eye, "x"), __am(eye, "y"), __am(eye, "z"), this.mode, this.turn, last, this.tile, this.lift * Math.PI / 180,
            this.near, this.far, 0, 0]);
        context.setTextureAt(0, this.texture);
        context.setSamplerStateAt(0, "repeat", "linear", "mipnone");
        context.setTextureAt(1, this.soil);
        // the ground is seen at a grazing angle, where plain mipmaps would smear it
        context.setSamplerStateAt(1, "repeat", "linear", "mipnone");
    }
    /** One picture of each kind at a time: a panorama takes 32 MB of video memory. */
    upload(old, source) {
        if (old)
            old.dispose();
        var made = this.context3D.createTexture(source ? source.naturalWidth : 2, source ? source.naturalHeight : 2, "bgra", false);
        if (source)
            made.uploadFromBitmapData({ width: __am(source, "naturalWidth"), height: __am(source, "naturalHeight"), _source: source });
        return made;
    }
}
PanoramaBackdrop.prototype.turn = 0;
PanoramaBackdrop.prototype.tile = 3;
PanoramaBackdrop.prototype.lift = 0;
PanoramaBackdrop.prototype.near = 8.5;
PanoramaBackdrop.prototype.far = 24;
PanoramaBackdrop.prototype.level = 0;
__m["scene/infrastructure/PanoramaBackdrop"] = PanoramaBackdrop;
__registerClass("scene.infrastructure.PanoramaBackdrop", PanoramaBackdrop);
})();
// scene/infrastructure/SceneLighting.hts
(() => {
/** The environment on screen: sky, sunlight, platform, backdrop and how far the camera may tilt there. */
class SceneLighting {
    /** highest the camera goes, in degrees: over the platform and in a photographed place */
    static STUDIO_TILT = 70;
    static OUTDOOR_TILT = 15;
    constructor(view, studio, backdrop, backdropMesh, orbit) {
        __field(this, "reflect", null);
        __field(this, "view", null);
        __field(this, "studio", null);
        __field(this, "backdrop", null);
        __field(this, "backdropMesh", null);
        __field(this, "orbit", null);
        __field(this, "environments", new __m["scene/infrastructure/EnvironmentLoader"]());
        __field(this, "studioTilt", 0);
        __field(this, "outdoors", false);
        __field(this, "current", null);
        __field(this, "onScreen", "");
        __field(this, "wanted", "");
        this.view = view;
        this.studio = studio;
        this.backdrop = backdrop;
        this.backdropMesh = backdropMesh;
        this.orbit = orbit;
        orbit.maxTiltAngle = SceneLighting.STUDIO_TILT;
    }
    get shown() {
        return this.onScreen;
    }
    get map() {
        return this.current;
    }
    /** How much the windows mirror in the place on screen. */
    get glassShine() {
        var look = null;
        var look = __m["scene/infrastructure/EnvironmentLoader"].settings(this.onScreen);
        return look.pano ? look.glass || 1 : 1;
    }
    /** Fetches the first environment: `done(id, map)` with the painted studio when `id` cannot come. */
    first(id, done) {
        ;
        var __self = this;
        this.environments.load(id, function (map) {
            // the painted studio needs no download
            if (!map)
                __self.first("white_studio", done);
            else
                done(id, map);
        });
    }
    /**
     * Fetches `id`; the current one stays on screen meanwhile. `busy(id)` says which one is on the way ("" for
     * none) and `refused(shown)` that it could not come.
     */
    follow(id, busy, refused) {
        ;
        var __self = this;
        if (id == this.wanted)
            return;
        this.wanted = id;
        busy(id == this.onScreen ? "" : id);
        if (id == this.onScreen)
            return;
        this.environments.load(id, function (map) {
            if (__self.wanted != id)
                return;
            busy("");
            if (map) {
                __self.show(id, map);
                return;
            }
            __self.wanted = __self.onScreen;
            refused(__self.onScreen);
        });
    }
    show(id, map) {
        var look = null, open = false, fade = null;
        var look = __m["scene/infrastructure/EnvironmentLoader"].settings(id);
        this.onScreen = id;
        this.wanted = id;
        this.current = map;
        this.view.scene.skyBox.environmentMap = map;
        this.view.scene.skyBox.color = __am(look, "backdrop");
        this.view.scene.light.direction = new Vector3D(__am(look, "x"), __am(look, "y"), __am(look, "z"));
        this.view.scene.light.color = __am(look, "light");
        this.view.scene.light.intensity = __am(look, "intensity");
        this.view.scene.light.ambient = __am(look, "ambient");
        this.view.scene.light.ambientColor = __am(look, "fill");
        var open = Boolean(look.pano || look.none);
        this.studio.platform.visible = !open;
        this.studio.material.color = __am(look, "floor");
        this.studio.material.specular = __am(look, "shine");
        this.studio.cast(__am(look, "x"), __am(look, "y"), __am(look, "z"), look.pano ? look.sunShadow : 0);
        // look across the place rather than down at it: past OUTDOOR_TILT the horizon leaves the picture
        // and the place with it
        this.orbit.maxTiltAngle = look.pano ? SceneLighting.OUTDOOR_TILT : SceneLighting.STUDIO_TILT;
        if (Boolean(__am(look, "pano")) != this.outdoors) {
            this.outdoors = Boolean(__am(look, "pano"));
            if (this.outdoors)
                this.studioTilt = this.orbit.tiltAngle;
            this.orbit.tiltAngle = this.outdoors ? Math.min(this.orbit.tiltAngle, 6) : this.studioTilt;
        }
        this.backdropMesh.visible = open;
        this.backdrop.mode = ((look.pano ? __m["scene/infrastructure/PanoramaBackdrop"].PANORAMA : __m["scene/infrastructure/PanoramaBackdrop"].CHECKER) | 0);
        this.backdrop.turn = look.pano ? look.turn : 0;
        if (look.pano) {
            this.backdrop.tile = __am(look, "tile");
            this.backdrop.lift = look.lift || 0;
            var fade = new __m["scene/domain/GroundFade"](look.near || 0, look.far || 0);
            this.backdrop.near = fade.near;
            this.backdrop.far = fade.far;
            this.backdrop.ground = this.environments.ground(id);
        }
        this.backdrop.panorama = look.pano ? this.environments.image(id) : null;
        if (this.reflect != null)
            this.reflect(map, look.glass || 1);
        document.body.setAttribute("data-tone", __am(look, "tone"));
    }
    /** Whether there is nothing behind the car: the picture is cut out, with a transparent PNG. */
    get seeThrough() {
        return Boolean(__m["scene/infrastructure/EnvironmentLoader"].settings(this.onScreen).none);
    }
    /** Puts a flat grey behind the car: 0 black, 1 white. */
    grey(level) {
        this.backdrop.mode = ((__m["scene/infrastructure/PanoramaBackdrop"].SOLID) | 0);
        this.backdrop.level = level;
    }
    /** Puts back the checkerboard of the see-through place. */
    pattern() {
        this.backdrop.mode = ((__m["scene/infrastructure/PanoramaBackdrop"].CHECKER) | 0);
    }
    /** Sunlight and sky as the tools read them. */
    report() {
        return [this.view.scene.light.direction.x, this.view.scene.light.direction.y, this.view.scene.light.direction.z,
            this.view.scene.light.color, this.view.scene.light.intensity, this.view.scene.light.ambient, this.view.scene.light.ambientColor,
            this.view.scene.skyBox.color];
    }
}
SceneLighting.prototype.reflect = null;
SceneLighting.prototype.view = null;
SceneLighting.prototype.studio = null;
SceneLighting.prototype.backdrop = null;
SceneLighting.prototype.backdropMesh = null;
SceneLighting.prototype.orbit = null;
SceneLighting.prototype.studioTilt = 0;
SceneLighting.prototype.outdoors = false;
SceneLighting.prototype.current = null;
SceneLighting.prototype.onScreen = "";
SceneLighting.prototype.wanted = "";
__implements(SceneLighting, [__m["scene/published/IShowroomLighting"]]);
__m["scene/infrastructure/SceneLighting"] = SceneLighting;
__registerClass("scene.infrastructure.SceneLighting", SceneLighting);
})();
// shared/IDomainEvent.hts
(() => {
var IDomainEvent = __interface("IDomainEvent", []);
__m["shared/IDomainEvent"] = IDomainEvent;
__registerClass("shared.IDomainEvent", IDomainEvent);
})();
// app/SavingChanged.hts
(() => {
/** The saving is no longer going as it was. */
class SavingChanged {
    constructor(from, to) {
        __field(this, "before", null);
        __field(this, "after", null);
        this.before = from;
        this.after = to;
        Object.freeze(this);
    }
    get from() {
        return this.before;
    }
    get to() {
        return this.after;
    }
}
SavingChanged.prototype.before = null;
SavingChanged.prototype.after = null;
__implements(SavingChanged, [__m["shared/IDomainEvent"]]);
__m["app/SavingChanged"] = SavingChanged;
__registerClass("app.SavingChanged", SavingChanged);
})();
// configuration/domain/LeftOutChoice.hts
(() => {
/** One choice that did not fit a version: the item, what was asked and what the new car got instead. */
class LeftOutChoice {
    constructor(item, asked, applied) {
        __field(this, "what", null);
        __field(this, "wanted", null);
        __field(this, "given", null);
        this.what = item;
        this.wanted = asked;
        this.given = applied;
        Object.freeze(this);
    }
    get item() {
        return this.what;
    }
    get asked() {
        return this.wanted;
    }
    /** Null when nothing took its place. */
    get applied() {
        return this.given;
    }
}
LeftOutChoice.prototype.what = null;
LeftOutChoice.prototype.wanted = null;
LeftOutChoice.prototype.given = null;
__m["configuration/domain/LeftOutChoice"] = LeftOutChoice;
__registerClass("configuration.domain.LeftOutChoice", LeftOutChoice);
})();
// configuration/domain/Paint.hts
(() => {
/** How the body is painted: colour, finish and whether the player picked it. */
class Paint {
    constructor(color, metallic, chosen) {
        __field(this, "shade", null);
        __field(this, "shiny", false);
        __field(this, "picked", false);
        this.shade = color;
        this.shiny = metallic;
        this.picked = chosen;
        Object.freeze(this);
    }
    get color() {
        return this.shade;
    }
    get metallic() {
        return this.shiny;
    }
    get chosen() {
        return this.picked;
    }
    equals(other) {
        return other != null && this.shade.equals(other.color) && other.metallic == this.shiny && other.chosen == this.picked;
    }
}
Paint.prototype.shade = null;
Paint.prototype.shiny = false;
Paint.prototype.picked = false;
__m["configuration/domain/Paint"] = Paint;
__registerClass("configuration.domain.Paint", Paint);
})();
// app/OpeningCheck.hts
(() => {
/**
 * The first thing the opening of the game asks: whether this session may save at all (design 2.10, b,
 * row 1). A save that cannot be read, or a garage whose cars vanished, is left as it is.
 */
class OpeningCheck {
    constructor(cars, garages, showrooms) {
        __field(this, "cars", null);
        __field(this, "garages", null);
        __field(this, "showrooms", null);
        this.cars = cars;
        this.garages = garages;
        this.showrooms = showrooms;
    }
    /** false: something saved cannot be trusted, and nothing is written from here on. */
    execute() {
        if (!this.cars.unreadable && !this.garages.unreadable && !this.showrooms.unreadable && !this.carsVanished())
            return true;
        this.cars.detach();
        this.garages.detach();
        this.showrooms.detach();
        return false;
    }
    /** Items are kept and no car is saved: rebuilding the garage would lose the labels of the player. */
    carsVanished() {
        var garage = null;
        if (this.cars.ids().length > 0)
            return false;
        var garage = this.garages.load();
        return garage != null && garage.items().length > 0;
    }
}
OpeningCheck.prototype.cars = null;
OpeningCheck.prototype.garages = null;
OpeningCheck.prototype.showrooms = null;
__m["app/OpeningCheck"] = OpeningCheck;
__registerClass("app.OpeningCheck", OpeningCheck);
})();
// app/GarageRebuild.hts
(() => {
/**
 * A garage put back in step with the saved cars (X2): an item without a car leaves, and every car without
 * a slot takes the first free one, in the order the cars were created, with a proposed label. The labels
 * of the items that have a car stay. No car is erased.
 */
class GarageRebuild {
    constructor(cars, labels) {
        __field(this, "cars", null);
        __field(this, "labels", null);
        this.cars = cars;
        this.labels = labels;
    }
    /** `wanted` are the cars to keep, oldest first: there must be slots for all of them. */
    fill(garage, wanted) {
        var item = null, id = null, kept = null;
        for (var item of __values(garage.items())) {
            if (!this.listed(wanted, item.id))
                garage.remove(item.id);
        }
        for (var id of __values(wanted)) {
            var kept = new __m["garage/domain/ItemId"](id.value);
            if (!garage.has(kept))
                garage.store(kept, this.labels.of(this.cars.load(id).version, garage));
        }
    }
    listed(wanted, item) {
        var id = null;
        for (var id of __values(wanted)) {
            if (id.value == item.value)
                return true;
        }
        return false;
    }
}
GarageRebuild.prototype.cars = null;
GarageRebuild.prototype.labels = null;
__m["app/GarageRebuild"] = GarageRebuild;
__registerClass("app.GarageRebuild", GarageRebuild);
})();
// ui/Notice.hts
(() => {
/** The line that says the game is not saving. */
class Notice {
    static messageFor(status) {
        if (status == __m["app/SavingStatus"].RETRYING)
            return "Not saved yet: your next change tries again.";
        if (status == __m["app/SavingStatus"].UNREADABLE)
            return "Can't read your saved cars. Nothing is saved.";
        if (status == __m["app/SavingStatus"].OTHER_TAB)
            return "Saved in another tab: this one stopped.";
        if (status == __m["app/SavingStatus"].YEAR_MISSING) {
            return "Couldn't load your saved year: showing the standard car. Nothing is saved; reload to try again.";
        }
        if (status == __m["app/SavingStatus"].YEAR_SOON) {
            return "Your saved year is coming soon: showing the standard car. Nothing is saved.";
        }
        return "";
    }
    static offersReload(status) {
        return status == __m["app/SavingStatus"].OTHER_TAB || status == __m["app/SavingStatus"].YEAR_MISSING;
    }
}
__m["ui/Notice"] = Notice;
__registerClass("ui.Notice", Notice);
})();
// assembly/domain/AppliedWheels.hts
(() => {
/**
 * The wheel values on the car, which may differ from the asked ones; the profile may stop between two
 * steps of the control.
 */
class AppliedWheels {
    /** `values` holds rimSize, profile, tyreWidth, offset and camber; it is copied. */
    constructor(values, held) {
        __field(this, "values", null);
        __field(this, "limited", null);
        this.values = { rimSize: __am(values, "rimSize"), profile: __am(values, "profile"), tyreWidth: __am(values, "tyreWidth"),
            offset: __am(values, "offset"), camber: __am(values, "camber") };
        this.limited = held.slice();
        Object.freeze(this);
    }
    get rimSize() {
        return ((__am(this.values, "rimSize")) | 0);
    }
    get profile() {
        return __am(this.values, "profile");
    }
    get tyreWidth() {
        return ((__am(this.values, "tyreWidth")) | 0);
    }
    get offset() {
        return ((__am(this.values, "offset")) | 0);
    }
    get camber() {
        return ((__am(this.values, "camber")) | 0);
    }
    get held() {
        return this.limited.slice();
    }
}
AppliedWheels.prototype.values = null;
AppliedWheels.prototype.limited = null;
__m["assembly/domain/AppliedWheels"] = AppliedWheels;
__registerClass("assembly.domain.AppliedWheels", AppliedWheels);
})();
// assembly/domain/HeldValue.hts
(() => {
/** A wheel value the rules held back: what the player asked and what is on the car. */
class HeldValue {
    constructor(field, asked, applied, rule) {
        __field(this, "what", null);
        __field(this, "wanted", NaN);
        __field(this, "given", NaN);
        __field(this, "why", null);
        this.what = field;
        this.wanted = asked;
        this.given = applied;
        this.why = rule;
        Object.freeze(this);
    }
    /** The rule that held it back. */
    get rule() {
        return this.why;
    }
    get field() {
        return this.what;
    }
    get asked() {
        return this.wanted;
    }
    get applied() {
        return this.given;
    }
}
HeldValue.prototype.what = null;
HeldValue.prototype.wanted = NaN;
HeldValue.prototype.given = NaN;
HeldValue.prototype.why = null;
__m["assembly/domain/HeldValue"] = HeldValue;
__registerClass("assembly.domain.HeldValue", HeldValue);
})();
// assembly/domain/WheelClearance.hts
(() => {
/**
 * The tyre never cuts the body. A request that would cut it gives way to the clearing combination of
 * profile, offset and camber closest to it: the smallest sum of squared deviations, each as a fraction of
 * its range. Rim and width are never changed. Because that set does not depend on the request, asking more
 * of a value never applies less of it.
 */
class WheelClearance {
    static FIELDS = ["rimSize", "profile", "tyreWidth", "offset", "camber"];
    static PROFILES_PER_POINT = ((10) | 0);
    constructor(arches, tyre, modelled, limits) {
        __field(this, "around", null);
        __field(this, "section", null);
        __field(this, "built", null);
        __field(this, "bounds", null);
        __field(this, "measured", {});
        this.around = arches.slice();
        this.section = tyre;
        this.built = modelled;
        this.bounds = limits;
        Object.freeze(this);
    }
    /** `rideHeight` in centimetres: the body moves, the hubs do not. */
    apply(asked, rideHeight) {
        var ranges = null, values = null, field = null, range = null, free = null, gaveWay = null, name = null, held = null, each = null, rule = null;
        rideHeight = ((rideHeight) | 0);
        var ranges = { rimSize: this.bounds.rimSize, profile: this.bounds.profile, tyreWidth: this.bounds.tyreWidth,
            offset: this.bounds.offset, camber: this.bounds.camber };
        var values = {};
        for (var field of __values(WheelClearance.FIELDS)) {
            var range = ranges[field];
            values[field] = Math.max(range.minimum, Math.min(range.maximum, asked[field]));
        }
        var free = this.nearestClearing(values, rideHeight);
        var gaveWay = {};
        for (var name of __keys(free)) {
            if (values[name] != free[name])
                gaveWay[name] = true;
            values[name] = free[name];
        }
        var held = [];
        for (var each of __values(WheelClearance.FIELDS)) {
            if (values[each] != asked[each]) {
                var rule = each in gaveWay ? "tyre clears the fender" : each + " range";
                held.push(new __m["assembly/domain/HeldValue"](each, asked[each], values[each], rule));
            }
        }
        return new __m["assembly/domain/AppliedWheels"](values, held);
    }
    nearestClearing(asked, rideHeight) {
        var offsets = null, cambers = null, most = NaN, grown = null, floor = NaN, best = null, cost = NaN, offset = NaN, across = NaN, camber = NaN, placed = NaN, key = null, profile = NaN, total = NaN;
        rideHeight = ((rideHeight) | 0);
        var offsets = this.nearestFirst(this.bounds.offset, __am(asked, "offset"));
        var cambers = this.nearestFirst(this.bounds.camber, __am(asked, "camber"));
        /* the tyre grown by the gap is the same at every place: rim and width never give way */
        var most = new __m["catalog/published/WheelSize"](__am(asked, "rimSize"), this.bounds.profile.maximum, __am(asked, "tyreWidth")).sidewallRatio(this.built);
        var grown = new __m["assembly/domain/Envelope"](this.section, this.section.inner * (asked.rimSize / this.built.rimSize), asked.tyreWidth / this.built.tyreWidth, most);
        /* first among the profiles on offer; only if none of them clears anywhere, among lower ones */
        for (var floor of __values([this.bounds.profile.minimum, 0])) {
            var best = null;
            var cost = Infinity;
            for (var offset of __values(offsets)) {
                var across = this.deviation(this.bounds.offset, __am(asked, "offset"), offset);
                if (across >= cost)
                    break;
                for (var camber of __values(cambers)) {
                    var placed = across + this.deviation(this.bounds.camber, __am(asked, "camber"), camber);
                    if (placed >= cost)
                        break;
                    var key = [__am(asked, "rimSize"), __am(asked, "tyreWidth"), rideHeight, offset, camber].join(" ");
                    if (!(key in this.measured))
                        this.measured[key] = this.largestProfile(asked, offset, camber, rideHeight, most, grown);
                    var profile = Math.min(__am(asked, "profile"), this.measured[key]);
                    var total = placed + this.deviation(this.bounds.profile, __am(asked, "profile"), profile);
                    if (profile >= floor && total < cost) {
                        cost = total;
                        best = { profile: profile, offset: offset, camber: camber };
                    }
                }
            }
            if (best != null)
                return best;
        }
        return { profile: 0 };
    }
    /** The largest profile that clears at this place, in tenths of a point. */
    largestProfile(asked, offset, camber, rideHeight, most, grown) {
        var top = 0, sidewall = NaN, arch = null;
        rideHeight = ((rideHeight) | 0);
        var top = ((this.bounds.profile.maximum) | 0);
        var sidewall = most;
        for (var arch of __values(this.around)) {
            sidewall = Math.min(sidewall, arch.largestSidewall(this.section, asked.rimSize / this.built.rimSize, asked.tyreWidth / this.built.tyreWidth, offset, camber, rideHeight, most, grown));
        }
        /* the wheel as modelled is always shown as it is */
        if (__am(asked, "rimSize") == this.built.rimSize && __am(asked, "tyreWidth") == this.built.tyreWidth && offset == 0 && camber == 0) {
            sidewall = Math.max(sidewall, Math.min(most, 1));
        }
        return Math.floor(top * (sidewall / most) * WheelClearance.PROFILES_PER_POINT + 0.000001) / WheelClearance.PROFILES_PER_POINT;
    }
    deviation(range, asked, value) {
        var part = NaN;
        var part = (value - asked) / (range.maximum - range.minimum);
        return part * part;
    }
    /** The whole numbers of the range, nearest to `value` first. */
    nearestFirst(range, value) {
        var list = null, v = NaN;
        var list = [value];
        for (var v = range.minimum; v <= range.maximum; v++) {
            if (v != value)
                list.push(v);
        }
        __sort(list, function (a, b) { return Math.abs(a - value) - Math.abs(b - value) || a - b; });
        return list;
    }
}
WheelClearance.prototype.around = null;
WheelClearance.prototype.section = null;
WheelClearance.prototype.built = null;
WheelClearance.prototype.bounds = null;
__m["assembly/domain/WheelClearance"] = WheelClearance;
__registerClass("assembly.domain.WheelClearance", WheelClearance);
})();
// assembly/infrastructure/GlbExtensions.hts
(() => {
/**
 * The one glTF extension the game accepts as required: KHR_mesh_quantization, whose whole content (narrower
 * number types) the loader of the engine already reads. The loader refuses any required extension, so a
 * file that requires only this one has the requirement renamed, byte for byte. Others are left to be refused.
 */
class GlbExtensions {
    static ACCEPTED = /"extensionsRequired":(\s*\[\s*"KHR_mesh_quantization"\s*\])/;
    /** `buffer` holds a GLB; answers it, changed in place when that requirement was the only one. */
    static accepted(buffer) {
        var length = 0, text = null, found = null, at = 0;
        var bytes = new window["Uint8Array"](buffer);
        var length = ((new window["DataView"](buffer).getUint32(12, true)) | 0);
        var text = new window["TextDecoder"]().decode(bytes.subarray(20, 20 + length));
        var found = GlbExtensions.ACCEPTED.exec(text);
        if (found == null)
            return buffer;
        // same number of bytes: only ASCII is swapped for ASCII
        var at = ((new window["TextEncoder"]().encode(text.substring(0, __am(found, "index"))).length) | 0);
        bytes.set(new window["TextEncoder"]().encode('"extensionsAccepted"'), 20 + at);
        return buffer;
    }
}
__m["assembly/infrastructure/GlbExtensions"] = GlbExtensions;
__registerClass("assembly.infrastructure.GlbExtensions", GlbExtensions);
})();
// assembly/domain/PaintRule.hts
(() => {
/** Which role a surface of the car has, from where it sits and the material its file gives it. */
class PaintRule {
    static RIM = /^wheel_.*_rim$/;
    /* "trim_back" is the inner face of a panel: it takes the colour of the car */
    static TRIM = /^trim(?!_back)/;
    /** `names` are those of the surface and of everything it hangs from, the nearest first. */
    roleOn(names, material) {
        var name = null;
        if (material != __m["shared/MaterialRole"].of("paint"))
            return material;
        for (var name of __values(names)) {
            if (PaintRule.RIM.test(name))
                return __m["shared/MaterialRole"].of("rim_paint");
            if (PaintRule.TRIM.test(name))
                return __m["shared/MaterialRole"].of("chrome");
        }
        return material;
    }
}
__m["assembly/domain/PaintRule"] = PaintRule;
__registerClass("assembly.domain.PaintRule", PaintRule);
})();
// shared/MaterialRole.hts
(() => {
/** What a surface of the car is made of, as the game calls it: one value for each role. */
class MaterialRole {
    static KNOWN = ["paint", "underbody", "chrome", "rubber", "glass", "interior_plastic",
        "interior_fabric", "light_red", "light_clear", "light_amber", "rim_paint"];
    static all = null;
    constructor(name) {
        __field(this, "role", null);
        this.role = name;
        Object.freeze(this);
    }
    /** The role of this name; refused when the game does not know it. */
    static of(name) {
        var known = null;
        if (MaterialRole.all == null) {
            MaterialRole.all = {};
            for (var known of __values(MaterialRole.KNOWN))
                MaterialRole.all[known] = new MaterialRole(known);
        }
        if (MaterialRole.KNOWN.indexOf(name) < 0)
            throw new __m["shared/DomainError"]("material-desconhecido", "unknown material " + name);
        return MaterialRole.all[name];
    }
    get name() {
        return this.role;
    }
}
MaterialRole.prototype.role = null;
__m["shared/MaterialRole"] = MaterialRole;
__registerClass("shared.MaterialRole", MaterialRole);
})();
// assembly/domain/IBodySurface.hts
(() => {
var IBodySurface = __interface("IBodySurface", []);
__m["assembly/domain/IBodySurface"] = IBodySurface;
__registerClass("assembly.domain.IBodySurface", IBodySurface);
})();
// assembly/domain/TyreSection.hts
(() => {
/** The tyre as built: its largest radius at each half millimetre from the middle plane, in metres. */
class TyreSection {
    /** Width of one bin of the section, in metres. */
    static BIN = 0.0005;
    constructor(radii, inner) {
        __field(this, "profile", null);
        __field(this, "bore", NaN);
        this.profile = radii.slice();
        this.bore = inner;
        Object.freeze(this);
    }
    get inner() {
        return this.bore;
    }
    get bins() {
        return ((this.profile.length) | 0);
    }
    /** How far the sidewall of this bin stands out from the inner edge. */
    heightAt(bin) {
        bin = ((bin) | 0);
        return this.profile[bin] - this.bore;
    }
}
TyreSection.prototype.profile = null;
TyreSection.prototype.bore = NaN;
__m["assembly/domain/TyreSection"] = TyreSection;
__registerClass("assembly.domain.TyreSection", TyreSection);
})();
// assembly/domain/WheelArch.hts
(() => {
/**
 * The body around one hub: x, y, z triples from it, in metres. `side` is +1 on the left and -1 on the
 * right.
 */
class WheelArch {
    constructor(side, points) {
        __field(this, "turned", 0);
        __field(this, "surface", null);
        side = ((side) | 0);
        this.turned = ((side) | 0);
        this.surface = points.slice();
        Object.freeze(this);
    }
    /**
     * The tallest sidewall, up to `most`, that keeps the tyre clear; 1 is the sidewall as built. `grown` is
     * the envelope of this tyre, rim, width and `most`, for who asks at many places.
     */
    largestSidewall(tyre, rimScale, widthScale, offset, camber, rideHeight, most, grown = null) {
        var inner = NaN, envelope = null, smallest = NaN, rise = NaN, angle = NaN, cos = NaN, sin = NaN, shift = NaN, sidewall = NaN, i = 0, px = NaN, py = NaN, z = NaN, y = NaN, radial = NaN, bin = 0;
        rideHeight = ((rideHeight) | 0);
        var inner = tyre.inner * rimScale;
        var envelope = grown != null ? grown : new __m["assembly/domain/Envelope"](tyre, inner, widthScale, most);
        var smallest = Math.pow(inner + 0.02, 2);
        var rise = rideHeight / 100;
        var angle = this.turned * camber * Math.PI / 180;
        var cos = Math.cos(angle);
        var sin = Math.sin(angle);
        var shift = this.turned * offset / 1000;
        var sidewall = most;
        for (var i = ((0) | 0); i < this.surface.length; (i = ((i + (3)) | 0))) {
            var px = this.surface[i] - shift;
            var py = this.surface[i + 1] + rise;
            var z = this.surface[i + 2];
            var y = sin * px + cos * py;
            var radial = y * y + z * z;
            if (radial > envelope.largest || radial < smallest)
                continue;
            var bin = ((Math.floor(Math.abs(cos * px - sin * py) / widthScale / __m["assembly/domain/TyreSection"].BIN)) | 0);
            if (envelope.holds(bin, radial)) {
                sidewall = Math.min(sidewall, envelope.allowedAt(bin, Math.sqrt(radial), inner, most));
            }
        }
        return sidewall;
    }
}
WheelArch.prototype.turned = 0;
WheelArch.prototype.surface = null;
__m["assembly/domain/WheelArch"] = WheelArch;
__registerClass("assembly.domain.WheelArch", WheelArch);
})();
// assembly/infrastructure/TyreShape.hts
(() => {
/**
 * One tyre geometry, re-shaped so that its inner edge follows the rim and its sidewall the profile and
 * width. It keeps what was modelled.
 */
class TyreShape {
    constructor(geometry) {
        __field(this, "geometry", null);
        __field(this, "inner", 9);
        __field(this, "outer", 0);
        __field(this, "base", void 0);
        __field(this, "key", "");
        var i = 0, r = NaN;
        this.geometry = geometry;
        this.base = geometry.positions.slice();
        for (var i = ((0) | 0); i < this.base.length; (i = ((i + (3)) | 0))) {
            var r = Math.sqrt(this.base[i + 1] * this.base[i + 1] + this.base[i + 2] * this.base[i + 2]);
            this.inner = Math.min(this.inner, r);
            this.outer = Math.max(this.outer, r);
        }
    }
    /** The largest radius of these tyres at each distance from their middle plane. */
    static section(shapes) {
        var bins = null, each = null;
        var bins = [];
        for (var each of __values(shapes))
            each.widen(bins);
        return new __m["assembly/domain/TyreSection"](bins, shapes[0].inner);
    }
    widen(bins) {
        var t = 0, k = 0, a = 0, b = 0, steps = 0, s = 0, x = NaN, y = NaN, z = NaN, bin = 0, r = NaN;
        var indices = this.geometry.indices;
        for (var t = ((0) | 0); t < indices.length; (t = ((t + (3)) | 0))) {
            for (var k = ((0) | 0); k < 3; (k = ((k + 1) | 0))) {
                var a = ((indices[t + k] * 3) | 0);
                var b = ((indices[t + (k + 1) % 3] * 3) | 0);
                // at least two samples per bin crossed, so no bin along the edge is left empty
                var steps = ((Math.max(1, Math.ceil(Math.abs(this.base[b] - this.base[a]) * 2 / __m["assembly/domain/TyreSection"].BIN))) | 0);
                for (var s = ((0) | 0); s <= steps; (s = ((s + 1) | 0))) {
                    var x = this.base[a] + (this.base[b] - this.base[a]) * s / steps;
                    var y = this.base[a + 1] + (this.base[b + 1] - this.base[a + 1]) * s / steps;
                    var z = this.base[a + 2] + (this.base[b + 2] - this.base[a + 2]) * s / steps;
                    var bin = ((int(Math.abs(x) / __m["assembly/domain/TyreSection"].BIN)) | 0);
                    var r = Math.sqrt(y * y + z * z);
                    while (bins.length <= bin)
                        bins.push(0);
                    bins[bin] = Math.max(bins[bin], r);
                }
            }
        }
    }
    /** The lowest point of the leaning tyre; negative and positive camber look the same from below. */
    lowest(width, lean) {
        var low = NaN, i = 0;
        var positions = this.geometry.positions;
        var low = 0;
        for (var i = ((0) | 0); i < positions.length; (i = ((i + (3)) | 0))) {
            low = Math.min(low, positions[i + 1] * Math.cos(lean) - Math.abs(positions[i]) * width * Math.sin(lean));
        }
        return low;
    }
    shape(rimScale, sidewall) {
        var wanted = null, i = 0, r = NaN, scale = NaN;
        var wanted = rimScale + " " + sidewall;
        if (this.key == wanted)
            return;
        // untouched meshes at the defaults: nothing to upload
        if (this.key == "" && rimScale == 1 && sidewall == 1)
            return;
        this.key = wanted;
        var positions = this.geometry.positions;
        for (var i = ((0) | 0); i < this.base.length; (i = ((i + (3)) | 0))) {
            var r = Math.sqrt(this.base[i + 1] * this.base[i + 1] + this.base[i + 2] * this.base[i + 2]);
            var scale = (this.inner * rimScale + (r - this.inner) * sidewall) / r;
            positions[i + 1] = this.base[i + 1] * scale;
            positions[i + 2] = this.base[i + 2] * scale;
        }
        this.geometry.invalidate();
    }
}
TyreShape.prototype.geometry = null;
TyreShape.prototype.inner = 9;
TyreShape.prototype.outer = 0;
TyreShape.prototype.key = "";
__m["assembly/infrastructure/TyreShape"] = TyreShape;
__registerClass("assembly.infrastructure.TyreShape", TyreShape);
})();
// assembly/infrastructure/WhitewallRing.hts
(() => {
/**
 * The light ring on the outer flank of a tyre. It lies on the tyre surface, between the rim and the
 * tread, and is laid out again when the fitment re-shapes the tyre; hung under the tyre mesh, it
 * follows width, offset and camber with it.
 */
class WhitewallRing {
    /** clearance over the rim edge, widest band, and how far below the tread radius the flank ends */
    static GAP = 0.003;
    static WIDTH = 0.042;
    static NARROWEST = 0.008;
    static TREAD = 0.025;
    /** how far the ring stands off the rubber, metres */
    static LIFT = 0.0012;
    static BIN = 0.001;
    static AROUND = ((72) | 0);
    static ACROSS = ((6) | 0);
    /**
     * `tyre` as modelled (before any fitment), `side` the direction of its outer face along x, and
     * the largest radius of the modelled rim.
     */
    constructor(tyre, side, rimRadius) {
        __field(this, "tyre", null);
        __field(this, "geometry", new Geometry());
        __field(this, "side", 0);
        __field(this, "rimRadius", NaN);
        __field(this, "inner", 9);
        __field(this, "outer", 0);
        __field(this, "flank", []);
        __field(this, "key", "");
        var t = 0, k = 0;
        side = ((side) | 0);
        this.tyre = tyre;
        this.side = ((side) | 0);
        this.rimRadius = rimRadius;
        var base = tyre.positions;
        var indices = tyre.indices;
        for (var t = ((0) | 0); t < indices.length; (t = ((t + (3)) | 0))) {
            for (var k = ((0) | 0); k < 3; (k = ((k + 1) | 0)))
                this.sample(base, indices[t + k] * 3, indices[t + (k + 1) % 3] * 3);
        }
    }
    /** Radius and reach along one edge of the tyre. */
    sample(base, a, b) {
        var from = NaN, to = NaN, steps = 0, s = 0, t = NaN, y = NaN, z = NaN, r = NaN, x = NaN, bin = 0;
        a = ((a) | 0);
        b = ((b) | 0);
        var from = Math.sqrt(base[a + 1] * base[a + 1] + base[a + 2] * base[a + 2]);
        var to = Math.sqrt(base[b + 1] * base[b + 1] + base[b + 2] * base[b + 2]);
        var steps = ((Math.max(1, Math.ceil(Math.abs(to - from) * 2 / WhitewallRing.BIN))) | 0);
        for (var s = ((0) | 0); s <= steps; (s = ((s + 1) | 0))) {
            var t = s / steps;
            var y = base[a + 1] + (base[b + 1] - base[a + 1]) * t;
            var z = base[a + 2] + (base[b + 2] - base[a + 2]) * t;
            var r = Math.sqrt(y * y + z * z);
            var x = this.side * (base[a] + (base[b] - base[a]) * t);
            var bin = ((int(r / WhitewallRing.BIN)) | 0);
            this.inner = Math.min(this.inner, r);
            this.outer = Math.max(this.outer, r);
            if (this.flank[bin] === undefined || x > this.flank[bin])
                this.flank[bin] = x;
        }
    }
    reach(radius) {
        var bin = 0, most = NaN, b = 0;
        var bin = ((int(radius / WhitewallRing.BIN)) | 0);
        var most = 0;
        for (var b = ((bin - 1) | 0); b <= bin + 1; (b = ((b + 1) | 0))) {
            if (this.flank[b] !== undefined)
                most = Math.max(most, this.flank[b]);
        }
        return most;
    }
    /** Lays the ring on the tyre as re-shaped by these fitment ratios. */
    shape(rimScale, sidewall) {
        var wanted = null, hole = NaN, from = NaN, top = NaN, to = NaN, positions = null, normals = null, indices = null, i = 0, radius = NaN, x = NaN, j = 0, angle = NaN, row = 0, n = 0, a = 0, b = 0, c = 0, d = 0;
        var wanted = rimScale + " " + sidewall;
        if (wanted == this.key)
            return;
        this.key = wanted;
        var hole = this.inner * rimScale;
        var from = this.rimRadius * rimScale + WhitewallRing.GAP;
        var top = hole + (this.outer - WhitewallRing.TREAD - this.inner) * sidewall;
        var to = Math.max(from + WhitewallRing.NARROWEST, Math.min(from + WhitewallRing.WIDTH, top));
        var positions = [];
        var normals = [];
        var indices = [];
        for (var i = ((0) | 0); i <= WhitewallRing.ACROSS; (i = ((i + 1) | 0))) {
            var radius = from + (to - from) * i / WhitewallRing.ACROSS;
            var x = this.side * (this.reach(this.inner + (radius - hole) / sidewall) + WhitewallRing.LIFT);
            for (var j = ((0) | 0); j < WhitewallRing.AROUND; (j = ((j + 1) | 0))) {
                var angle = j * 2 * Math.PI / WhitewallRing.AROUND;
                positions.push(x, radius * Math.cos(angle), radius * Math.sin(angle));
                normals.push(this.side, 0, 0);
            }
        }
        for (var row = ((0) | 0); row < WhitewallRing.ACROSS; (row = ((row + 1) | 0))) {
            for (var n = ((0) | 0); n < WhitewallRing.AROUND; (n = ((n + 1) | 0))) {
                var a = ((row * WhitewallRing.AROUND + n) | 0);
                var b = ((row * WhitewallRing.AROUND + (n + 1) % WhitewallRing.AROUND) | 0);
                var c = ((a + WhitewallRing.AROUND) | 0);
                var d = ((b + WhitewallRing.AROUND) | 0);
                if (this.side > 0)
                    indices.push(a, c, d, a, d, b);
                else
                    indices.push(a, d, c, a, b, d);
            }
        }
        this.geometry.setData(positions, indices, normals);
    }
}
WhitewallRing.prototype.tyre = null;
WhitewallRing.prototype.side = 0;
WhitewallRing.prototype.rimRadius = NaN;
WhitewallRing.prototype.inner = 9;
WhitewallRing.prototype.outer = 0;
WhitewallRing.prototype.key = "";
__m["assembly/infrastructure/WhitewallRing"] = WhitewallRing;
__registerClass("assembly.infrastructure.WhitewallRing", WhitewallRing);
})();
// assembly/infrastructure/BodySurface.hts
(() => {
/**
 * Samples the meshes of the body around the hubs; build it after the corners, with everything as modelled
 * and closed.
 */
class BodySurface {
    /** spacing of the body samples, metres */
    static SAMPLE = 0.007;
    /** `corners` holds {node, side} of each wheel. */
    constructor(body, corners) {
        __field(this, "sampled", []);
        var corner = null, hub = null, points = null;
        for (var corner of __values(corners)) {
            var hub = corner.node.sceneTransform.transformVector(new Vector3D(0, 0, 0, 1));
            var points = [];
            this.sample(body, hub, points, {});
            this.sampled.push(new __m["assembly/domain/WheelArch"](__am(corner, "side"), points));
        }
    }
    arches() {
        return this.sampled.slice();
    }
    sample(node, hub, points, seen) {
        var mesh = null, world = null, i = 0, v = null, t = 0, c = 0;
        var mesh = __as(node, Mesh);
        if (mesh) {
            var matrix = node.sceneTransform;
            var positions = mesh.geometry.positions;
            var world = [];
            for (var i = ((0) | 0); i < positions.length; (i = ((i + (3)) | 0))) {
                var v = matrix.transformVector(new Vector3D(positions[i], positions[i + 1], positions[i + 2], 1));
                world.push([v.x - hub.x, v.y - hub.y, v.z - hub.z]);
            }
            var indices = mesh.geometry.indices;
            for (var t = ((0) | 0); t < indices.length; (t = ((t + (3)) | 0))) {
                this.fill(world[indices[t]], world[indices[t + 1]], world[indices[t + 2]], points, seen);
            }
        }
        for (var c = ((0) | 0); c < node.numChildren; (c = ((c + 1) | 0)))
            this.sample(node.getChildAt(c), hub, points, seen);
    }
    /** Points over one triangle, kept only where a wheel can reach, one per small cell. */
    fill(a, b, c, points, seen) {
        var k = 0, reach = NaN, longest = NaN, n = 0, i = 0, j = 0, x = NaN, y = NaN, z = NaN, radial = NaN, cell = null;
        for (var k = ((0) | 0); k < 3; (k = ((k + 1) | 0))) {
            var reach = k == 0 ? 0.24 : 0.5;
            if (Math.min(a[k], b[k], c[k]) > reach || Math.max(a[k], b[k], c[k]) < -reach)
                return;
        }
        var longest = Math.max(this.distance(a, b), this.distance(b, c), this.distance(c, a));
        var n = ((Math.max(1, Math.ceil(longest / BodySurface.SAMPLE))) | 0);
        for (var i = ((0) | 0); i <= n; (i = ((i + 1) | 0))) {
            for (var j = ((0) | 0); j <= n - i; (j = ((j + 1) | 0))) {
                var x = a[0] + ((b[0] - a[0]) * i + (c[0] - a[0]) * j) / n;
                var y = a[1] + ((b[1] - a[1]) * i + (c[1] - a[1]) * j) / n;
                var z = a[2] + ((b[2] - a[2]) * i + (c[2] - a[2]) * j) / n;
                // the ride height moves the body from 5 cm lower to 8 cm higher
                var radial = y * y + z * z;
                if (Math.abs(x) > 0.24 || radial > 0.21 || y < -0.3)
                    continue;
                var cell = Math.round(x * 250) + " " + Math.round(y * 250) + " " + Math.round(z * 250);
                if (seen[cell])
                    continue;
                seen[cell] = true;
                points.push(x, y, z);
            }
        }
    }
    distance(a, b) {
        var x = NaN, y = NaN, z = NaN;
        var x = a[0] - b[0];
        var y = a[1] - b[1];
        var z = a[2] - b[2];
        return Math.sqrt(x * x + y * y + z * z);
    }
}
__implements(BodySurface, [__m["assembly/domain/IBodySurface"]]);
__m["assembly/infrastructure/BodySurface"] = BodySurface;
__registerClass("assembly.infrastructure.BodySurface", BodySurface);
})();
// assembly/infrastructure/PartHighlighter.hts
(() => {
/** Lights one part up and gives it its materials back. */
class PartHighlighter {
    constructor() {
        __field(this, "marked", []);
        __field(this, "originals", []);
    }
    mark(part) {
        var glow = null;
        this.clear();
        var glow = new ColorMaterial(0xffa21f);
        glow.emissive = 0.35;
        glow.doubleSided = true;
        this.light(part, glow);
    }
    clear() {
        var i = 0;
        for (var i = ((0) | 0); i < this.marked.length; (i = ((i + 1) | 0)))
            this.marked[i].material = this.originals[i];
        this.marked = [];
        this.originals = [];
    }
    light(node, glow) {
        var mesh = null, i = 0;
        if (!node.visible)
            return;
        var mesh = __as(node, Mesh);
        if (mesh) {
            this.marked.push(mesh);
            this.originals.push(mesh.material);
            mesh.material = glow;
        }
        for (var i = ((0) | 0); i < node.numChildren; (i = ((i + 1) | 0)))
            this.light(node.getChildAt(i), glow);
    }
}
__m["assembly/infrastructure/PartHighlighter"] = PartHighlighter;
__registerClass("assembly.infrastructure.PartHighlighter", PartHighlighter);
})();
// assembly/infrastructure/MovingParts.hts
(() => {
/** The doors and lids, turning on the node, axis and angle of the version. */
class MovingParts {
    constructor(root, openings) {
        __field(this, "root", null);
        __field(this, "doors", null);
        __field(this, "angles", {});
        this.root = root;
        this.doors = openings;
    }
    /** Eases doors and lids towards their open or closed angle. */
    animate(open) {
        var door = null, name = null, angle = NaN, node = null;
        for (var door of __values(this.doors)) {
            var name = door.node;
            var angle = name in this.angles ? this.angles[name] : 0;
            angle += ((open[name] ? 1 : 0) - angle) * 0.11;
            this.angles[name] = angle;
            var node = this.root.findChild(name);
            if (door.axis == "x")
                node.rotationX = door.degrees * angle;
            else if (door.axis == "y")
                node.rotationY = door.degrees * angle;
            else
                node.rotationZ = door.degrees * angle;
        }
    }
    /** The door or lid this mesh belongs to, or null. */
    openingOf(node) {
        var door = null;
        while (node) {
            for (var door of __values(this.doors)) {
                if (door.node == node.name)
                    return node.name;
            }
            node = node.parent;
        }
        return null;
    }
}
MovingParts.prototype.root = null;
MovingParts.prototype.doors = null;
__m["assembly/infrastructure/MovingParts"] = MovingParts;
__registerClass("assembly.infrastructure.MovingParts", MovingParts);
})();
// catalog/domain/PartKind.hts
(() => {
/** What sort of common part it is: only one of an exclusive kind goes on the car. */
class PartKind {
    static WHEELS = new PartKind("wheels", true);
    static BUMPERS = new PartKind("bumpers", true);
    static ACCESSORY = new PartKind("accessory", false);
    constructor(name, exclusive) {
        __field(this, "sort", null);
        __field(this, "onlyOne", false);
        this.sort = name;
        this.onlyOne = exclusive;
        Object.freeze(this);
    }
    get name() {
        return this.sort;
    }
    get exclusive() {
        return this.onlyOne;
    }
    /** Whether the part is modelled at the hub, and not in its place in the car. */
    get modelledAtHub() {
        return this.sort == "wheels";
    }
    equals(other) {
        return other != null && other.name == this.sort;
    }
}
PartKind.prototype.sort = null;
PartKind.prototype.onlyOne = false;
__m["catalog/domain/PartKind"] = PartKind;
__registerClass("catalog.domain.PartKind", PartKind);
})();
// catalog/domain/CarMeasures.hts
(() => {
/** What a car is expected to measure; `frontTrack` and `rearTrack` are stated only by some. */
class CarMeasures {
    constructor(length, width, height, wheelbase, frontTrack = null, rearTrack = null) {
        __field(this, "sizes", null);
        this.sizes = [length, width, height, wheelbase, frontTrack, rearTrack];
        Object.freeze(this);
    }
    get length() { return this.sizes[0]; }
    get width() { return this.sizes[1]; }
    get height() { return this.sizes[2]; }
    get wheelbase() { return this.sizes[3]; }
    get frontTrack() { return this.sizes[4]; }
    get rearTrack() { return this.sizes[5]; }
}
CarMeasures.prototype.sizes = null;
__m["catalog/domain/CarMeasures"] = CarMeasures;
__registerClass("catalog.domain.CarMeasures", CarMeasures);
})();
// catalog/domain/CarVersionFactory.hts
(() => {
/** Makes a version: a base from what it states, a child from its parent and what differs. */
class CarVersionFactory {
    constructor() {
        Object.freeze(this);
    }
    base(delta) {
        if (delta.line == null || delta.years == null || delta.palette == null) {
            throw new __m["shared/DomainError"]("I6", delta.id.value + ", extends: a base states its line, years and palette");
        }
        return new __m["catalog/domain/CarVersion"](delta);
    }
    /** Copies the parent, drops what the child removes and lays over it what the child states. */
    derive(parent, delta) {
        var gone = null;
        var gone = delta.removed;
        return new __m["catalog/domain/CarVersion"](new __m["catalog/domain/VersionDelta"](delta.id, delta.line != null ? delta.line : parent.line, delta.years != null ? delta.years : parent.years, delta.palette != null ? delta.palette : parent.palette, this.nodes(parent, delta, gone), this.openings(parent, delta, gone), this.parts(parent, delta, gone), delta.offers != null ? delta.offers : parent.offers, this.mountings(parent, delta), null, delta.factory != null ? delta.factory : parent.factory, delta.limits != null ? delta.limits : parent.limits, delta.label, delta.model != null ? delta.model : parent.model, this.partNames(parent, delta, gone), delta.car != null ? delta.car : parent.car, this.partFiles(parent, delta), delta.available), parent.id);
    }
    partFiles(parent, delta) {
        var kept = null, stated = null, part = null;
        var kept = parent.partFiles;
        var stated = delta.partFiles;
        for (var part of __keys(stated))
            kept[part] = stated[part];
        return kept;
    }
    partNames(parent, delta, gone) {
        var kept = null, removed = null, stated = null, node = null;
        var kept = parent.partNames;
        for (var removed of __values(gone))
            delete kept[removed];
        var stated = delta.partNames;
        for (var node of __keys(stated))
            kept[node] = stated[node];
        return kept;
    }
    nodes(parent, delta, gone) {
        var kept = null, node = null, added = null;
        var kept = [];
        for (var node of __values(parent.nodes)) {
            if (gone.indexOf(node) < 0)
                kept.push(node);
        }
        for (var added of __values(delta.parts)) {
            if (added.parent != null && kept.indexOf(added.node) < 0)
                kept.push(added.node);
        }
        return kept;
    }
    openings(parent, delta, gone) {
        return __toVector(this.overlaid(parent.openings, delta.openings, gone, __bm(this, "nodeOf")));
    }
    parts(parent, delta, gone) {
        return __toVector(this.overlaid(parent.parts, delta.parts, gone, __bm(this, "nodeOf")));
    }
    mountings(parent, delta) {
        var restated = null, stated = null, kept = null, old = null;
        var restated = {};
        for (var stated of __values(delta.mountings))
            restated["#" + this.partOnBumper(stated)] = true;
        var kept = [];
        for (var old of __values(parent.mountings)) {
            if (!(("#" + this.partOnBumper(old)) in restated))
                kept.push(old);
        }
        return kept.concat(delta.mountings);
    }
    nodeOf(item) {
        return __am(item, "node");
    }
    partOnBumper(item) {
        return item.part.value + " " + item.on;
    }
    /** Overrides by key: the old keep their place, those of a removed key go and the new ones follow. */
    overlaid(old, stated, gone, keyOf) {
        var kept = null, at = null, item = null, over = null, key = null;
        var kept = [];
        var at = {};
        for (var item of __values(old)) {
            if (gone.indexOf(keyOf(item)) < 0)
                at["#" + keyOf(item)] = kept.push(item) - 1;
        }
        for (var over of __values(stated)) {
            var key = "#" + keyOf(over);
            if (key in at)
                kept[at[key]] = over;
            else
                kept.push(over);
        }
        return kept;
    }
}
__m["catalog/domain/CarVersionFactory"] = CarVersionFactory;
__registerClass("catalog.domain.CarVersionFactory", CarVersionFactory);
})();
// catalog/infrastructure/ManifestReader.hts
(() => {
/** Translates the parsed JSON into the words of the domain; what a child leaves out stays null. */
class ManifestReader {
    partOf(data) {
        var size = null;
        var size = __am(data, "modelled");
        return new __m["catalog/domain/CommonPart"](new __m["shared/PartId"](__am(data, "id")), __am(data, "label"), this.kindOf(data), size ? new __m["catalog/published/WheelSize"](__am(size, "rimSize"), __am(size, "profile"), __am(size, "tyreWidth")) : null, this.partIds(__am(data, "requires")), this.partIds(__am(data, "incompatible")), data.file ? data.file : null);
    }
    /** A model of car, from assets/cars; the tracks are stated only by some. */
    carOf(data) {
        var lines = null, line = null, size = null, track = null;
        var lines = [];
        for (var line of __values(__am(data, "lines")))
            lines.push(new __m["catalog/domain/ProductionLine"](__am(line, "id"), __am(line, "label")));
        var size = __am(data, "measures");
        var track = size.track ? size.track : [null, null];
        return new __m["catalog/domain/CarModel"](new __m["shared/CarModelId"](__am(data, "id")), __am(data, "label"), new __m["shared/VersionId"](__am(data, "base")), lines, new __m["catalog/domain/CarMeasures"](this.measureOf(__am(size, "length")), this.measureOf(__am(size, "width")), this.measureOf(__am(size, "height")), this.measureOf(__am(size, "wheelbase")), this.measureOf(track[0]), this.measureOf(track[1])));
    }
    /** [expected, tolerance]. */
    measureOf(pair) {
        return pair != null ? new __m["catalog/domain/Measure"](pair[0], pair[1]) : null;
    }
    deltaOf(data) {
        return new __m["catalog/domain/VersionDelta"](new __m["shared/VersionId"](__am(data, "id")), data.line ? new __m["catalog/domain/ProductionLine"](__am(data.line, "id"), __am(data.line, "label")) : null, data.years ? this.yearsOf(data) : null, data.palette ? this.paletteOf(data) : null, data.nodes ? __toVector(__am(data, "nodes")) : null, this.openingsOf(data), this.wornBy(data), data.offers ? this.partIds(__am(data, "offers")) : null, this.mountingsOf(data), data.remove ? __toVector(__am(data, "remove")) : null, data.factory ? this.factoryOf(__am(data, "factory")) : null, data.limits ? this.limitsOf(__am(data, "limits")) : null, __am(data, "label"), data.model ? data.model : null, __am(data, "partNames"), data.car ? new __m["shared/CarModelId"](__am(data, "car")) : null, __am(data, "files"), __am(data, "available") !== false);
    }
    yearsOf(data) {
        return this.stated(__am(data, "id"), "years", function () { return new __m["catalog/domain/YearRange"](data.years[0], data.years[1]); });
    }
    /** A value object knows neither version nor field: its refusal is told again with both (R2.1.3). */
    stated(version, field, make) {
        try {
            return make();
        }
        catch (error) {
            if (!(__is(error /*@is*/, __m["shared/DomainError"])))
                throw error;
            throw new __m["shared/DomainError"](__cast(__m["shared/DomainError"], error).invariant, version + ", " + field + ": " + error.message);
        }
    }
    kindOf(data) {
        var kind = null;
        for (var kind of __values([__m["catalog/domain/PartKind"].WHEELS, __m["catalog/domain/PartKind"].BUMPERS, __m["catalog/domain/PartKind"].ACCESSORY])) {
            if (kind.name == __am(data, "kind"))
                return kind;
        }
        throw new __m["shared/DomainError"]("tipo-desconhecido", data.id + ", kind: there is no kind " + data.kind);
    }
    partIds(names) {
        var found = null, name = null;
        var found = [];
        for (var name of __values(names))
            found.push(new __m["shared/PartId"](name));
        return found;
    }
    paletteOf(data) {
        var colors = null, hex = null;
        if (typeof data.palette.approximate != "boolean") {
            throw new __m["shared/DomainError"]("I9", data.id + ", palette: it does not say if it is approximate");
        }
        var colors = [];
        for (var hex of __values(__am(data.palette, "colors")))
            colors.push(new __m["shared/Color"](parseInt(hex, 16)));
        return this.stated(__am(data, "id"), "palette", function () { return new __m["catalog/published/Palette"](colors, __am(data.palette, "approximate")); });
    }
    openingsOf(data) {
        var found = null, node = null, door = null;
        var found = [];
        for (var node of __keys(__am(data, "openings"))) {
            var door = data.openings[node];
            found.push(new __m["catalog/published/Opening"](node, __am(door, "role"), __am(door, "axis"), __am(door, "degrees"), __am(door, "label")));
        }
        return found;
    }
    /** What is replaced keeps its node; what is added says under which node it goes. */
    wornBy(data) {
        var found = null, node = null, added = null;
        var found = [];
        for (var node of __keys(__am(data, "replace")))
            found.push(new __m["catalog/domain/FactoryPart"](node, data.replace[node]));
        for (var added of __keys(__am(data, "add"))) {
            found.push(new __m["catalog/domain/FactoryPart"](added, data.add[added].file, data.add[added].parent));
        }
        return found;
    }
    /** `attach[part][bumper or "any"]` is one point, or a list of them. */
    mountingsOf(data) {
        var found = null, part = null, on = null, at = null;
        var found = [];
        for (var part of __keys(__am(data, "attach"))) {
            for (var on of __keys(data.attach[part])) {
                for (var at of __values([].concat(data.attach[part][on]))) {
                    found.push(new __m["catalog/domain/Mounting"](new __m["shared/PartId"](part), on, new __m["catalog/published/AttachmentPoint"](__am(at, "support"), __toVector(__am(at, "position")), __toVector(__am(at, "scale")), at.turn ? at.turn : 0, at.piece ? at.piece : null, at.contacts ? at.contacts : null)));
                }
            }
        }
        return found;
    }
    factoryOf(data) {
        var set = null;
        var set = __am(data, "wheelSettings");
        return new __m["catalog/published/FactorySetup"](new __m["shared/PartId"](__am(data, "wheels")), new __m["shared/PartId"](__am(data, "bumpers")), set ? new __m["catalog/published/WheelSettings"](__am(set, "rimSize"), __am(set, "profile"), __am(set, "tyreWidth"), __am(set, "offset"), __am(set, "camber")) : null, data.height ? data.height : 0, __am(data, "whitewall") === true);
    }
    limitsOf(data) {
        var wheels = null;
        var wheels = __am(data, "wheelSettings");
        return new __m["catalog/published/VersionLimits"](this.rangeOf(__am(data, "height")), this.rangeOf(__am(data, "tint")), new __m["catalog/published/WheelLimits"](this.rangeOf(__am(wheels, "rimSize")), this.rangeOf(__am(wheels, "profile")), this.rangeOf(__am(wheels, "tyreWidth")), this.rangeOf(__am(wheels, "offset")), this.rangeOf(__am(wheels, "camber"))));
    }
    /** [minimum, maximum] or [minimum, maximum, step]. */
    rangeOf(ends) {
        return new __m["catalog/published/Range"](ends[0], ends[1], ends.length > 2 ? ends[2] : 1);
    }
}
__m["catalog/infrastructure/ManifestReader"] = ManifestReader;
__registerClass("catalog.infrastructure.ManifestReader", ManifestReader);
})();
// configuration/domain/CarRules.hts
(() => {
/** What the choices of a car have to satisfy on the version it was born with. */
class CarRules {
    constructor(offer) {
        __field(this, "offered", null);
        __field(this, "accepted", null);
        this.offered = offer;
        this.accepted = new __m["configuration/domain/CompatibleAccessories"](offer.accessories);
        Object.freeze(this);
    }
    /** The specification of the accessories of this version. */
    get accessories() {
        return this.accepted;
    }
    demand(choices) {
        var part = null;
        this.demandOffered(this.offered.wheels, "C1", "wheels", choices.wheels);
        this.demandOffered(this.offered.bumpers, "C1", "bumper", choices.bumper);
        new __m["configuration/domain/RideHeight"](choices.height, this.offered.height);
        new __m["configuration/domain/Tint"](choices.tint, this.offered.tint);
        new __m["configuration/domain/AccessorySet"](this.accepted, choices.accessories);
        this.demandWheelSettings(choices);
        for (var part of __values(choices.open))
            this.demandOffered(this.offered.openings, "C5", "opening", part);
    }
    demandWheelSettings(choices) {
        var limits = null;
        var limits = this.offered.wheelLimits;
        limits.rimSize.demand(choices.rimSize, "C9", "rim size");
        limits.profile.demand(choices.profile, "C9", "profile");
        limits.tyreWidth.demand(choices.tyreWidth, "C9", "tyre width");
        limits.offset.demand(choices.offset, "C9", "offset");
        limits.camber.demand(choices.camber, "C9", "camber");
    }
    demandOffered(ids, invariant, what, chosen) {
        if (__m["configuration/domain/CompatibleAccessories"].includes(ids, chosen))
            return;
        throw new __m["shared/DomainError"](invariant, what + " " + chosen.value + " is not offered by the version");
    }
}
CarRules.prototype.offered = null;
CarRules.prototype.accepted = null;
__m["configuration/domain/CarRules"] = CarRules;
__registerClass("configuration.domain.CarRules", CarRules);
})();
// configuration/domain/SurpriseChoices.hts
(() => {
/** Items picked by chance among what a version accepts. */
class SurpriseChoices {
    /** The manifest of a version does not list rim colours: these are the ones the game offers. */
    static RIMS = [0xdcd8c6, 0xf4f4f4, 0x1b1c1f, 0xc9a227, 0xb3151c, 0x7f8790];
    static METALLIC_CHANCE = 0.5;
    static ACCESSORY_CHANCE = 0.3;
    static WHITEWALL_CHANCE = 0.3;
    /** The darkest glass a surprise brings: a black window would hide the car. */
    static DARKEST = ((89) | 0);
    static of(offer, current, dice) {
        var limits = null;
        var limits = offer.wheelLimits;
        return current.changing({ rimSize: SurpriseChoices.along(limits.rimSize, dice), profile: SurpriseChoices.along(limits.profile, dice),
            tyreWidth: SurpriseChoices.along(limits.tyreWidth, dice), offset: SurpriseChoices.along(limits.offset, dice),
            camber: SurpriseChoices.along(limits.camber, dice), whitewall: dice.next() < SurpriseChoices.WHITEWALL_CHANCE,
            paint: SurpriseChoices.any(offer.palette.colors, dice), paintChosen: true,
            metallic: dice.next() < SurpriseChoices.METALLIC_CHANCE, rim: new __m["shared/Color"](SurpriseChoices.any(SurpriseChoices.RIMS, dice)),
            wheels: SurpriseChoices.any(offer.wheels, dice), bumper: SurpriseChoices.any(offer.bumpers, dice), height: SurpriseChoices.along(offer.height, dice),
            tint: offer.tint.nearest(Math.floor(dice.next() * (SurpriseChoices.DARKEST + 1))), accessories: SurpriseChoices.accessories(offer, dice) });
    }
    static any(list, dice) {
        return list[Math.floor(dice.next() * list.length)];
    }
    /** One of the values the control of the range can stop at. */
    static along(range, dice) {
        var stops = 0;
        var stops = ((Math.floor((range.maximum - range.minimum) / range.step) + 1) | 0);
        return ((range.minimum + range.step * Math.floor(dice.next() * stops)) | 0);
    }
    static accessories(offer, dice) {
        var set = null, rule = null;
        var set = new __m["configuration/domain/AccessorySet"](new __m["configuration/domain/CompatibleAccessories"](offer.accessories));
        for (var rule of __values(offer.accessories)) {
            if (dice.next() < SurpriseChoices.ACCESSORY_CHANCE)
                set = set.fit(rule.id);
        }
        return set.ids;
    }
}
__m["configuration/domain/SurpriseChoices"] = SurpriseChoices;
__registerClass("configuration.domain.SurpriseChoices", SurpriseChoices);
})();
// configuration/domain/AccessorySet.hts
(() => {
/** The accessories fitted to the car, always satisfying the specification. */
class AccessorySet {
    constructor(rules, ids = null) {
        __field(this, "accepted", null);
        __field(this, "carried", null);
        this.accepted = rules;
        this.carried = ids != null ? ids.slice() : [];
        if (!rules.isSatisfiedBy(this.carried)) {
            throw new __m["shared/DomainError"]("C4", "the accessories " + this.names(this.carried) + " do not go together");
        }
        Object.freeze(this);
    }
    get ids() {
        return this.carried.slice();
    }
    contains(id) {
        return __m["configuration/domain/CompatibleAccessories"].includes(this.carried, id);
    }
    /** Another set with this accessory and what it needs; what cannot stay beside them leaves. */
    fit(id) {
        var wanted = null, brought = null, kept = null, each = null;
        var wanted = [id];
        var brought = this.accepted.withRequired(wanted);
        var kept = brought.slice();
        for (var each of __values(this.carried)) {
            if (!__m["configuration/domain/CompatibleAccessories"].includes(brought, each) && !this.accepted.clashes(each, brought))
                kept.push(each);
        }
        return new AccessorySet(this.accepted, this.accepted.standing(kept));
    }
    /** Another set without this accessory and without what sat on it. */
    remove(id) {
        var kept = null, each = null;
        var kept = [];
        for (var each of __values(this.carried)) {
            if (!each.equals(id))
                kept.push(each);
        }
        return new AccessorySet(this.accepted, this.accepted.standing(kept));
    }
    equals(other) {
        return other != null && this.names(other.ids) == this.names(this.carried);
    }
    /** The ids in a stable order: the order they were fitted in does not matter. */
    names(ids) {
        var found = null, id = null;
        var found = [];
        for (var id of __values(ids))
            found.push(id.value);
        __sort(found);
        return found.join();
    }
}
AccessorySet.prototype.accepted = null;
AccessorySet.prototype.carried = null;
__m["configuration/domain/AccessorySet"] = AccessorySet;
__registerClass("configuration.domain.AccessorySet", AccessorySet);
})();
// configuration/domain/AccessoriesChanged.hts
(() => {
/** The accessories of a car are not the ones they were: which car, and what it carries now. */
class AccessoriesChanged {
    constructor(car, accessories) {
        __field(this, "changed", null);
        __field(this, "carried", null);
        this.changed = car;
        this.carried = accessories.slice();
        Object.freeze(this);
    }
    get car() {
        return this.changed;
    }
    get accessories() {
        return this.carried.slice();
    }
}
AccessoriesChanged.prototype.changed = null;
AccessoriesChanged.prototype.carried = null;
__implements(AccessoriesChanged, [__m["shared/IDomainEvent"]]);
__m["configuration/domain/AccessoriesChanged"] = AccessoriesChanged;
__registerClass("configuration.domain.AccessoriesChanged", AccessoriesChanged);
})();
// configuration/domain/CompatibleAccessories.hts
(() => {
/** Whether a set of accessories may ride the car together (C4). */
class CompatibleAccessories {
    constructor(rules) {
        __field(this, "needs", {});
        __field(this, "refuses", {});
        var rule = null;
        for (var rule of __values(rules)) {
            this.needs[rule.id.value] = rule.requires;
            this.refuses[rule.id.value] = rule.incompatible;
        }
        Object.freeze(this);
    }
    isSatisfiedBy(ids) {
        var seen = null, id = null;
        var seen = {};
        for (var id of __values(ids)) {
            if (!(id.value in this.needs) || id.value in seen || this.clashes(id, ids))
                return false;
            seen[id.value] = true;
        }
        return this.standing(ids).length == ids.length;
    }
    /** Whether one of the two declares it cannot share the car with the other. */
    clashes(id, others) {
        var other = null;
        for (var other of __values(others)) {
            if (CompatibleAccessories.includes(this.refuses[id.value], other) || CompatibleAccessories.includes(this.refuses[other.value], id))
                return true;
        }
        return false;
    }
    /** The ones that still have everything they need; what leaves takes its dependents with it. */
    standing(ids) {
        var left = null, size = 0, kept = null, id = null;
        var left = ids.slice();
        var size = ((-1) | 0);
        while (size != left.length) {
            size = ((left.length) | 0);
            var kept = [];
            for (var id of __values(left)) {
                if (this.hasAll(this.needs[id.value], left))
                    kept.push(id);
            }
            left = kept;
        }
        return left;
    }
    hasAll(wanted, ids) {
        var needed = null;
        for (var needed of __values(wanted)) {
            if (!CompatibleAccessories.includes(ids, needed))
                return false;
        }
        return true;
    }
    /** Whether the list holds this id, compared by value. */
    static includes(ids, wanted) {
        var id = null;
        for (var id of __values(ids)) {
            if (id.equals(wanted))
                return true;
        }
        return false;
    }
    /** These accessories and everything they need, each one once. */
    withRequired(ids) {
        var found = null, seen = null, waiting = null, id = null, needed = null;
        var found = [];
        var seen = {};
        var waiting = ids.slice();
        while (waiting.length) {
            var id = waiting.shift();
            if (seen[id.value])
                continue;
            seen[id.value] = true;
            found.push(id);
            for (var needed of __values(this.needs[id.value]))
                waiting.push(needed);
        }
        return found;
    }
}
__m["configuration/domain/CompatibleAccessories"] = CompatibleAccessories;
__registerClass("configuration.domain.CompatibleAccessories", CompatibleAccessories);
})();
// scene/published/DisplayedCarChanged.hts
(() => {
/** The showroom shows another car: which one it showed, and which one it shows now. */
class DisplayedCarChanged {
    constructor(from, to) {
        __field(this, "before", null);
        __field(this, "after", null);
        this.before = from;
        this.after = to;
        Object.freeze(this);
    }
    get from() {
        return this.before;
    }
    get to() {
        return this.after;
    }
}
DisplayedCarChanged.prototype.before = null;
DisplayedCarChanged.prototype.after = null;
__implements(DisplayedCarChanged, [__m["shared/IDomainEvent"]]);
__m["scene/published/DisplayedCarChanged"] = DisplayedCarChanged;
__registerClass("scene.published.DisplayedCarChanged", DisplayedCarChanged);
})();
// scene/domain/GroundFade.hts
(() => {
/** Metres from the car where the own ground of a place starts and finishes fading into its photo. */
class GroundFade {
    static NEAR = 8.5;
    static FAR = 24;
    /** A place that says nothing, or zero, takes the usual distances. */
    constructor(near = 0, far = 0) {
        __field(this, "start", NaN);
        __field(this, "end", NaN);
        this.start = near > 0 ? near : GroundFade.NEAR;
        this.end = far > 0 ? far : GroundFade.FAR;
        Object.freeze(this);
    }
    get near() {
        return this.start;
    }
    get far() {
        return this.end;
    }
}
GroundFade.prototype.start = NaN;
GroundFade.prototype.end = NaN;
__m["scene/domain/GroundFade"] = GroundFade;
__registerClass("scene.domain.GroundFade", GroundFade);
})();
// assembly/domain/Envelope.hts
(() => {
/** A tyre grown by the gap the body must keep, all round: a disc, so it is the same on the shoulder. */
class Envelope {
    /** The tyre is kept this far from the body, in any direction: 3 mm. */
    static GAP = 0.003;
    /** `inner` is the inner edge of the tyre on the rim it will wear, `sidewall` the tallest one asked. */
    constructor(tyre, inner, widthScale, sidewall) {
        __field(this, "section", null);
        __field(this, "rounds", []);
        __field(this, "squared", []);
        __field(this, "top", 0);
        var bin = NaN, reach = 0, d = 0, apart = NaN, b = 0, grown = NaN, n = 0, round = NaN;
        this.section = tyre;
        var bin = __m["assembly/domain/TyreSection"].BIN * widthScale;
        var reach = ((Math.floor(Envelope.GAP / bin) + 1) | 0);
        for (var d = ((0) | 0); d <= reach; (d = ((d + 1) | 0))) {
            var apart = Math.max(0, d - 1) * bin;
            this.rounds.push(apart > Envelope.GAP ? -1 : Math.sqrt(Envelope.GAP * Envelope.GAP - apart * apart));
        }
        for (var b = ((0) | 0); b < tyre.bins + reach; (b = ((b + 1) | 0))) {
            var grown = 0;
            for (var n = ((Math.max(0, b - reach)) | 0); n <= b + reach && n < tyre.bins; (n = ((n + 1) | 0))) {
                var round = this.roundAt(b - n);
                if (round >= 0)
                    grown = Math.max(grown, inner + tyre.heightAt(n) * sidewall + round);
            }
            this.squared.push(grown * grown);
            this.top = Math.max(this.top, grown * grown);
        }
    }
    /** The square of the farthest the grown tyre goes from the axle. */
    get largest() {
        return this.top;
    }
    /** Whether something this far from the axle, `bin` half millimetres aside, is inside the grown tyre. */
    holds(bin, radial) {
        bin = ((bin) | 0);
        return bin < this.squared.length && radial < this.squared[bin];
    }
    /** How tall the sidewall may be before reaching a point inside the grown tyre. */
    allowedAt(bin, distance, inner, most) {
        var allowed = NaN, reach = 0, k = 0, near = NaN, height = NaN;
        bin = ((bin) | 0);
        var allowed = most;
        var reach = ((this.rounds.length - 1) | 0);
        for (var k = ((Math.max(0, bin - reach)) | 0); k <= bin + reach && k < this.section.bins; (k = ((k + 1) | 0))) {
            var near = this.roundAt(bin - k);
            var height = this.section.heightAt(k);
            if (near >= 0 && height > 0)
                allowed = Math.min(allowed, (distance - inner - near) / height);
        }
        return allowed;
    }
    roundAt(apart) {
        apart = ((apart) | 0);
        return this.rounds[Math.abs(apart)];
    }
}
Envelope.prototype.section = null;
Envelope.prototype.top = 0;
__m["assembly/domain/Envelope"] = Envelope;
__registerClass("assembly.domain.Envelope", Envelope);
})();
// catalog/domain/Measure.hts
(() => {
/** A size expected of a car, in metres, and how far the model may be from it. */
class Measure {
    constructor(value, tolerance) {
        __field(this, "expected", NaN);
        __field(this, "slack", NaN);
        this.expected = value;
        this.slack = tolerance;
        Object.freeze(this);
    }
    get value() {
        return this.expected;
    }
    get tolerance() {
        return this.slack;
    }
}
Measure.prototype.expected = NaN;
Measure.prototype.slack = NaN;
__m["catalog/domain/Measure"] = Measure;
__registerClass("catalog.domain.Measure", Measure);
})();
// configuration/domain/RideHeight.hts
(() => {
/** How far the suspension raises or lowers the car, in centimetres. */
class RideHeight {
    constructor(centimetres, limits) {
        __field(this, "amount", 0);
        centimetres = ((centimetres) | 0);
        limits.demand(centimetres, "C2", "ride height");
        this.amount = ((centimetres) | 0);
        Object.freeze(this);
    }
    get centimetres() {
        return ((this.amount) | 0);
    }
    equals(other) {
        return other != null && other.centimetres == this.amount;
    }
}
RideHeight.prototype.amount = 0;
__m["configuration/domain/RideHeight"] = RideHeight;
__registerClass("configuration.domain.RideHeight", RideHeight);
})();
// configuration/domain/Tint.hts
(() => {
/** How dark the glass is, in percent. */
class Tint {
    constructor(percent, limits) {
        __field(this, "darkness", 0);
        percent = ((percent) | 0);
        limits.demand(percent, "C3", "tint");
        this.darkness = ((percent) | 0);
        Object.freeze(this);
    }
    get percent() {
        return ((this.darkness) | 0);
    }
    equals(other) {
        return other != null && other.percent == this.darkness;
    }
}
Tint.prototype.darkness = 0;
__m["configuration/domain/Tint"] = Tint;
__registerClass("configuration.domain.Tint", Tint);
})();
return __m["Main"];
})()
