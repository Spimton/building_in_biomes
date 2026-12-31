import { world, system, DimensionTypes, EquipmentSlot } from '@minecraft/server'
import { ConfigEntity } from "../CONFIG.js";
import { spiral, shootSpread, calculateFinalHpDamage } from "./projectiles.js";
import { ChampConfig, resolveRangedDamage } from "./champion.js";
import { dodgeProjectiles } from "./strafeScript.js";



const WeeperConfig = ConfigEntity.weeperConfig;



const activeCharges = new Map();



function YetAnotherGetRandomInt(min, max, int = false) {
    const returning = Math.random() * (max - min + 1) + min;
    return int ? Math.floor(returning) : returning;
}



const weeper_dodge_config = {
    ownerTag: "spimton:weeper_target",

    // How far away projectiles can be detected
    detectionRange: WeeperConfig.projectileDodge.detectionRange,

    // How close the projectile's predicted path
    // needs to come to the entity before dodging
    dodgeRadius: WeeperConfig.projectileDodge.dodgeRadius,

    // How far ahead to predict the projectile's path
    predictionTime: WeeperConfig.projectileDodge.predictionTime,

    // Horizontal dodge strength
    dodgeStrength: WeeperConfig.projectileDodge.dodgeStrength,

    // Number of ticks before the entity can dodge again
    cooldown: WeeperConfig.projectileDodge.cooldown
};











//const weeperIntervals = new Map();

system.runInterval(() => {
    const dimensionIds = DimensionTypes.getAll().map(
        dimensionType => world.getDimension(dimensionType.typeId)
    );
    for (const dimension of dimensionIds) {

        for (const entity of dimension.getEntities({
            type: "spimton:weeper"
        })) {

            const distance = distanceToSurface(entity);
            const phase = entity.getProperty("spimton:phase");
            const Arrests = entity.dimension.getEntities({ type: "spimton:sudden_cardiac_arrest" });
            if (Arrests.length > 9) {
                const arrest = Arrests[Math.floor(Math.random() * Arrests.length)];
                arrest.triggerEvent("minecraft:start_exploding")
            }

            if (distance === Infinity) {
                entity.applyImpulse({
                    x: 0,
                    y: 0.6,
                    z: 0,
                });
                continue;
            }

            if (
                phase < 3 &&
                distance <= WeeperConfig.phase1Height
            ) {
                entity.applyImpulse({
                    x: 0,
                    y: 1.225 - distance / WeeperConfig.phase1Height,
                    z: 0,
                });
            }
            else if (
                phase === 3 &&
                distance <= WeeperConfig.phase2Height
            ) {
                entity.applyImpulse({
                    x: 0,
                    y: 0.225,
                    z: 0,
                });
            }


        }
    }
}, 10);


system.runInterval(() => {
    const dimensionIds = DimensionTypes.getAll().map(
        dimensionType => world.getDimension(dimensionType.typeId)
    );
    for (const dimension of dimensionIds) {
        for (const entity of dimension.getEntities({
            type: "spimton:weeper"
        })) {
            const cooldown =
                entity.getDynamicProperty("ProjectileDodgeCooldown") ?? 0;

            if (cooldown > 0) {
                entity.setDynamicProperty(
                    "ProjectileDodgeCooldown",
                    cooldown - 1
                );

                return;
            }
            const phase = entity.getProperty("spimton:phase");
            const armor = entity.getProperty("spimton:armor_color");
            const projectileHit = entity.getDynamicProperty("spimton:weeper_arrow_adaptation") ?? 0;
            const chance = Math.random() + WeeperConfig.projectileDodge.projectileHitBase + WeeperConfig.projectileDodge.projectileHitIncrease * projectileHit
            if (phase < 2 && armor != 1 && chance >= 1) {
                dodgeProjectiles(entity, weeper_dodge_config);
            }
        }
    }
}, 1)


system.runInterval(() => {
    for (const [id, charge] of activeCharges) {
        const { entity } = charge;

        try {



            entity.applyImpulse({
                x: charge.dirX * WeeperConfig.jaronaSpeed,
                y: charge.dirY * WeeperConfig.jaronaSpeed / 2,
                z: charge.dirZ * WeeperConfig.jaronaSpeed
            });
            const entities = entity.dimension.getEntities({ location: entity.location, excludeFamilies: ["creeper"], maxDistance: 2.2 });
            for (const damagee of entities) {
                damagee.applyDamage(charge.damage, { cause: "entityAttack", damagingEntity: entity })
                damagee.applyKnockback({ x: 0, z: 0 }, 1);
            }

            charge.ticks--;

            if (charge.ticks <= 0) {

                activeCharges.delete(id);
            }

        } catch (e) {
            console.warn(`Charge entity invalid: ${e}`);
            activeCharges.delete(id);
        }
    }
}, 1);


world.afterEvents.dataDrivenEntityTrigger.subscribe(data => {

    const { eventId, entity } = data;



    if (entity.typeId === "spimton:weeper") {

        const { x, y, z } = entity.getViewDirection();


        switch (eventId) {
            case "spimton:tnt_rain_1":
                shootAroundHead(entity.dimension, entity.getHeadLocation(), Math.ceil(Math.random() * 9), "spimton:tnt_weeper_proj", Math.random() * 1.225, Math.random())
                break;
            case "spimton:tnt_rain_2":
                shootAroundHead(entity.dimension, entity.getHeadLocation(), Math.ceil(Math.random() * 14), "spimton:tnt_weeper_proj", Math.random() * 2.25, Math.random())
                break;
            case "spimton:commence_phase_1":
                entity.dimension.createExplosion(entity.location, WeeperConfig.initialExplosionRadius, { breaksBlocks: world.gameRules.mobGriefing, causesFire: false, source: entity })
                /* const id = system.runInterval(() => {
                     try {
                         const distance = distanceToSurface(entity);
 
                         if (distance <= WeeperConfig.phase1Height && entity.getProperty("spimton:phase") < 3) {
                             entity.applyImpulse({
                                 x: 0,
                                 y: 1.225 - distance / WeeperConfig.phase1Height,
                                 z: 0,
                             });
                         }
                         /* else if (distance <= WeeperConfig.phase2Height && entity.getProperty("spimton:phase") == 3) {
                              entity.applyImpulse({
                                  x: 0,
                                  y: 1 - distance / WeeperConfig.phase2Height,
                                  z: 0,
                              });
                          }
                     } catch {
                         system.clearRun(id);
                         weeperIntervals.delete(entity.id);
                     }
                 }, 10);
 
                 weeperIntervals.set(entity.id, id);  */
                break;
            case "spimton:charge_check":
                const creepersC = entity.dimension.getEntities({ location: entity.location, type: "minecraft:creeper", maxDistance: 32 });
                const length = creepersC.length;
                if (length > 0) {
                    for (const creeper of creepersC) {

                        creeper.addEffect("instant_health", 40);
                        creeper.dimension.spawnEntity("lightning_bolt", creeper.getHeadLocation());
                        creeper.addEffect("speed", 200, { amplifier: 1, showParticles: false })
                        creeper.addTag("spimton:charged_weeper")
                    };
                }
                else {
                    entity.dimension.spawnEntity("lightning_bolt", entity.getHeadLocation());
                    entity.triggerEvent("spimton:charge_self")
                };
                break;
            case "spimton:spawn_powerup":

                const MaxSpawns = WeeperConfig.powerupRate * 2
                const intervalTicks = Math.max(1, Math.floor(40 / MaxSpawns));

                const dimension = entity.dimension
                const center = entity.getHeadLocation();
                const radius = WeeperConfig.phase1Height * 0.9;


                let spawned = 0;

                const runId = system.runInterval(() => {
                    if (spawned >= MaxSpawns) {
                        system.clearRun(runId);
                        return;
                    }
                    const theta = Math.random() * Math.PI * 2;
                    const phi = Math.acos(2 * Math.random() - 1);

                    const dx = Math.sin(phi) * Math.cos(theta);
                    const dy = Math.cos(phi);
                    const dz = Math.sin(phi) * Math.sin(theta);

                    const spawnPos = {
                        x: center.x + dx * radius,
                        y: center.y + dy * radius,
                        z: center.z + dz * radius,
                    };

                    const arrow = dimension.spawnEntity("spimton:weeper_heal", spawnPos);

                    // Shoot toward the center
                    const speed = 2;

                    arrow.getComponent("projectile").shoot({
                        x: -dx * speed,
                        y: -dy * speed,
                        z: -dz * speed,
                    });

                    spawned++;
                }, intervalTicks);
                break;
            case "spimton:roar_end":

                entity.applyImpulse({
                    x: -x,
                    y: 0.1997,
                    z: -z
                })
                break;
            case "spimton:arrivederci":


                let arric = 0;

                const arri = system.runInterval(() => {
                    try {
                        if (arric >= WeeperConfig.arrivederciCount) {
                            system.clearRun(arri);
                            return;
                        }




                        entity.applyImpulse({
                            x: -x * WeeperConfig.arrivederciDist,
                            y: 0.06,
                            z: -z * WeeperConfig.arrivederciDist
                        });
                        const location = entity.location;
                        const phaseW = entity.getComponent("health");
                        if (phaseW.currentValue / phaseW.effectiveMax >= 0.5) {
                            entity.dimension.spawnEntity("spimton:cspore", location);
                        }
                        else {
                            entity.triggerEvent("spimton:vizier_rain_secret")
                        }

                        arric++;
                    }
                    catch (e) {
                        console.warn(e)
                        system.clearRun(arri);
                    }

                }, 5);

                break;
            case "spimton:jarona":
                let Jamultiplier = entity.getDynamicProperty("spimton:weeper_creeper_absorption");
                if (Jamultiplier === undefined) Jamultiplier = 0;

                const wargets = entity.dimension.getEntities({ location: entity.location, maxRange: 32, closest: 1, tags: ["spimton:weeper_target"] });

                for (const target of wargets) {

                    entity.teleport(entity.location, {
                        facingLocation: target.location
                    });
                    if (activeCharges.has(entity.id))
                        activeCharges.delete(entity.id);
                    const dx = target.location.x - entity.location.x;
                    const dz = target.location.z - entity.location.z;
                    const dy = target.location.y - entity.location.y;

                    const length = Math.hypot(dx, dz, dy);

                    if (length === 0) return;

                    activeCharges.set(entity.id, {
                        entity,
                        dirX: dx / length,
                        dirZ: dz / length,
                        dirY: dy / length,
                        ticks: WeeperConfig.jaronaDuration,
                        damage: WeeperConfig.jaronaDamage * (1 + (Jamultiplier / 15))
                    });
                }
                break;
            case "spimton:tnt_spiral":
                if (Math.random() > 0.1997) {
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, true, 0, 4, 2, 1)
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, true, 180, 4, 2, 1)
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, true, 90, 4, 2, 1)
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, true, 270, 4, 2, 1)
                }
                else {
                    const random = Math.random() > 0.5 ? true : false;
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, random, 0, 4, 2, 1)
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, random, 180, 4, 2, 1)
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, random, 90, 4, 2, 1)
                    spiral(entity, "spimton:tnt_weeper_proj", 30, 22.5, 0.5, 0.1225, random, 270, 4, 2, 1)
                }
                break;
            case "spimton:shoot_tele":
                shootSpread(entity, 120, 5, 0.5, "spimton:weeperball_2_neo", "spimton:weeper_target", 0)
                break;
            case "spimton:shoot_tele_distance":
                entity.dimension.spawnParticle("spimton:lightning_blast_weeper", entity.getHeadLocation())
                shootAroundHead(entity.dimension, entity.getHeadLocation(), 12, "spimton:weeperball_2_neo_alt", 1.82, 0, 1.997);
                break;
            case "spimton:melee_shockwave":
                const absorbed = entity.getDynamicProperty("spimton:weeper_impulse_absorption") ?? 0;
                const damagees = entity.dimension.getEntities({ location: entity.location, maxDistance: WeeperConfig.shockwaveBaseRadius + absorbed * WeeperConfig.shockwaveRadiusMultiplier, excludeFamilies: ["spimton:weeper", "spimton:creeper"] });
                for (const damagee of damagees) {
                    const dx = damagee.location.x - entity.location.x;
                    const dz = damagee.location.z - entity.location.z;
                    const dy = damagee.location.y - entity.location.y;
                    const distance = Math.hypot(dz, dx, dy);
                    const damage = ((WeeperConfig.shockwaveBaseDamage + WeeperConfig.shockwaveDamageMultiplier * absorbed) / (1 + distance * WeeperConfig.shochwaveDistanceDamageModifier));
                    if (damage > 0) damagee.applyDamage(calculateFinalHpDamage(damage, damagee.getComponent("health").effectiveMax * WeeperConfig.shockwaveHpDamage, WeeperConfig.maxHpDamageMultiplier), { damagingEntity: entity, cause: "entityAttack" });
                    damagee.applyImpulse({
                        x: dx / distance * 1.997,
                        z: dz / distance * 1.997,
                        y: 0.35
                    })

                };
                entity.setDynamicProperty("spimton:weeper_impulse_absorption", 0)
                break;
            case "spimton:absorb_creepies":
                let increment = 0;

                const creepers = entity.dimension.getEntities({ location: entity.location, maxDistance: 32, type: "minecraft:creeper" });
                for (const creeper of creepers) {
                    increment += WeeperConfig.creeperDamageMultiplier;
                    creeper.triggerEvent("minecraft:start_exploding_forced");
                }

                const creepies = entity.dimension.getEntities({ location: entity.location, maxDistance: 32, type: "spimton:creepie_hostile" });
                for (const creepie of creepies) {
                    increment += WeeperConfig.creepieDamageMultiplier;
                    creepie.triggerEvent("minecraft:start_exploding_forced");
                };
                entity.setDynamicProperty("spimton:weeper_creeper_absorption", increment)

                break;
            case "spimton:last_jarona":
                entity.setDynamicProperty("spimton:weeper_creeper_absorption", 0);
                break;
            case "spimton:vizier_rain":
                const maxStrafe = WeeperConfig.vizierStrafe;
                entity.applyImpulse({
                    x: YetAnotherGetRandomInt(-maxStrafe, maxStrafe),
                    y: 0.1225,
                    z: YetAnotherGetRandomInt(-maxStrafe, maxStrafe)
                })
                break;
            case "spimton:tnt_rain_1_phase2":
                shootAroundHead(entity.dimension, {
                    x: entity.getHeadLocation().x,
                    y: entity.getHeadLocation().y + 2,
                    z: entity.getHeadLocation().z,
                }, YetAnotherGetRandomInt(6, 8), "spimton:tnt_weeper_proj", 1.225, 0.1997)
                break;
            case "spimton:tnt_rain_2_phase2":

                shootAroundHead(entity.dimension, {
                    x: entity.getHeadLocation().x,
                    y: entity.getHeadLocation().y + 2,
                    z: entity.getHeadLocation().z,
                }, YetAnotherGetRandomInt(12, 16), "spimton:tnt_weeper_proj", 2.45, 0.1997);
                const strafe = WeeperConfig.tntStrafe;
                entity.applyImpulse({
                    x: YetAnotherGetRandomInt(-strafe, strafe),
                    y: 0.1225,
                    z: YetAnotherGetRandomInt(-strafe, strafe)
                })
                break;









        }
    }
    if (entity.typeId === "spimton:weeperball_4_neo") {
        switch (eventId) {
            case "spimton:desp":
                // entity.dimension.createExplosion(entity.getHeadLocation(), entity.getProperty("spimton:size"), { breaksBlocks: false, source: entity });
                entity.remove()
                break;
        }
    }
    if (entity.typeId === "spimton:weeperball_5_neo") {
        if (eventId === "spimton:splode") {
            const armorcolor = entity.getProperty("spimton:armor_color");
            let directions = [{}, {}, {}, {}];
            switch (armorcolor) {
                case 2:
                    directions = [
                        {
                            x: 1.225,
                            y: 0,
                            z: 0
                        },
                        {
                            x: -1.225,
                            y: 0,
                            z: 0
                        },
                        {
                            x: 0,
                            y: 0,
                            z: 1.225
                        },
                        {
                            x: 0,
                            y: 0,
                            z: -1.225
                        }
                    ];
                    break;
                case 1:
                    directions = [
                        {
                            x: 0.866,
                            y: 0,
                            z: 0.866
                        },
                        {
                            x: -0.866,
                            y: 0,
                            z: 0.866
                        },
                        {
                            x: -0.866,
                            y: 0,
                            z: -0.866
                        },
                        {
                            x: 0.866,
                            y: 0,
                            z: -0.866
                        }
                    ];
                    break;
                case 0:
                    const ww = entity.getViewDirection();
                    const length = Math.hypot(ww.x, ww.z);
                    directions = [
                        {
                            x: (ww.x / length) * 1.225,
                            y: 0,
                            z: (ww.z / length) * 1.225
                        },
                        {
                            x: (ww.z / length) * -1.225,
                            y: 0,
                            z: (ww.x / length) * 1.225
                        },
                        {
                            x: (ww.z / length) * 1.225,
                            y: 0,
                            z: (ww.x / length) * -1.225
                        },
                        {
                            x: (ww.x / length) * -1.225,
                            y: 0,
                            z: (ww.z / length) * -1.225
                        }
                    ]
            };
            const { x, y, z } = entity.location;
            for (const direction of directions) {
                const projectile = entity.dimension.spawnEntity("spimton:weeperball_6_neo", { x: x, y: y + 0.66, z: z })
                projectile.setProperty("spimton:armor_color", armorcolor)
                projectile.getComponent("projectile").shoot(direction)
            }
        }
        else if (eventId === "spimton:desp") {
            const rot = entity.getRotation();

            entity.setRotation({
                x: rot.x,
                y: rot.y + 45
            });
        }




    }
    if (entity.typeId === "spimton:weeperball_7_neo") {
        if (eventId === "spimton:splode") {
            let directions = [{
                x: 1.225,
                y: 0,
                z: 0
            },
            {
                x: -1.225,
                y: 0,
                z: 0
            },
            {
                x: 0,
                y: 0,
                z: 1.225
            },
            {
                x: 0,
                y: 0,
                z: -1.225
            },
            {
                x: 0.866,
                y: 0,
                z: -0.866
            },
            {
                x: 0.866,
                y: 0,
                z: 0.866
            },
            {
                x: -0.866,
                y: 0,
                z: 0.866
            },
            {
                x: -0.866,
                y: 0,
                z: -0.866
            }
            ]
            const { x, y, z } = entity.location;
            for (const direction of directions) {
                const projectile = entity.dimension.spawnEntity("spimton:weeperball_8_neo", { x: x, y: y + 1.5, z: z })
                projectile.getComponent("projectile").shoot(direction)
            }
        }




    }
})


export function distanceToSurface(entity) {
    const dimension = entity.dimension;
    const loc = entity.location;

    const x = Math.floor(loc.x);
    const z = Math.floor(loc.z);

    for (let y = Math.floor(loc.y); y >= -64; y--) {
        const block = dimension.getBlock({ x, y, z });

        if (block && !block.isAir) {
            return loc.y - (y + 1);
        }
    }

    return Infinity;
}




export function shootAroundHead(
    dimension,
    headPos,
    count,
    projectileId,
    velocity,
    toY,
    xOffset = 0
) {
    const step = (Math.PI * 2) / count;

    for (let i = 0; i < count; i++) {
        const angle = i * step;

        const direction = {
            x: Math.cos(angle),
            y: toY,
            z: Math.sin(angle)
        };

        const spawnPos = {
            x: headPos.x + direction.x * xOffset,
            y: headPos.y + direction.y * xOffset,
            z: headPos.z + direction.z * xOffset
        };

        const projectile = dimension.spawnEntity(projectileId, spawnPos);

        projectile.applyImpulse({
            x: direction.x * velocity,
            y: direction.y * velocity,
            z: direction.z * velocity
        });
    }
}

const DamageCapBypassSource = WeeperConfig.damageCapBypassSource;

world.beforeEvents.entityHurt.subscribe((event) => {
    if (event.hurtEntity.typeId === "spimton:weeper" && !DamageCapBypassSource.includes(event.damageSource.cause)) {
        if (event.damage > WeeperConfig.damageCap) event.damage = damageCapCalculation(event.damage, WeeperConfig.damageCap, WeeperConfig.damageCapReduction, WeeperConfig.hardDamageCap);
        if (event.hurtEntity.getProperty("spimton:armor_color") == 1 && event.hurtEntity.getProperty("spimton:armor")) {
            event.damage /= WeeperConfig.electricArmorReduction;
        }
        if (event.hurtEntity.getProperty("spimton:armor_color") == 2 && event.hurtEntity.getProperty("spimton:armor")) {
            event.cancel = true;
        }


    }
    if (event.damageSource.damagingProjectile && event.damageSource.cause === "projectile") {
        if (event.damageSource.damagingProjectile.typeId === "spimton:fist_of_the_north_star") {

            const power = event.damageSource.damagingProjectile.getProperty("spimton:powerup")
            event.damage = event.damage * (1 + WeeperConfig.fotnsDamageMult * power) + event.hurtEntity.getComponent("health").effectiveMax * WeeperConfig.fotnsPercDamage;
            console.warn(event.damage);

        }
    }
    if (event.damageSource.damagingEntity && event.hurtEntity.typeId === "spimton:justice_champion" && !ChampConfig.rangedDamageBypassSource.includes(event.damageSource.cause)) {
        const distance = Math.hypot(
            event.damageSource.damagingEntity.location.x - event.hurtEntity.location.x,
            event.damageSource.damagingEntity.location.y - event.hurtEntity.location.y,
            event.damageSource.damagingEntity.location.z - event.hurtEntity.location.z,

        );
        event.damage = resolveRangedDamage(event.damage, distance, ChampConfig);
    }
    if (event.hurtEntity.typeId === "spimton:overgrown_archshaman" && !ConfigEntity.archshamanConfig.counterBypassSource.includes(event.damageSource.cause)) {
        console.warn("§6Save?")
        const health = event.hurtEntity.getComponent("health");
        if (health.currentValue - event.damage <= 0) {
            console.warn("§6Death case")
            if (event.hurtEntity.getProperty("spimton:is_countering")) {
                if (event.damage == 1) event.damage = 0
                else event.damage = health.currentValue - 1;

            }
            else {
                const suns = event.hurtEntity.dimension.getEntities({ maxDistance: 32, location: event.hurtEntity.location, type: "spimton:sun" })
                if (suns.length > 0) {
                    if (event.damage == 1) event.damage = 0
                    else event.damage = health.currentValue - 1;
                    system.run(() => {

                        event.hurtEntity.addEffect("instant_damage", 1, { amplifier: suns.length * 2 })
                        event.hurtEntity.addEffect("resistance", 100, { amplifier: 4 })

                        event.hurtEntity.runCommand("function mob/overgrown/dialog_save");
                        event.hurtEntity.dimension.spawnParticle("minecraft:totem_particle", event.hurtEntity.getHeadLocation());
                        event.hurtEntity.dimension.playSound("random.totem", event.hurtEntity.location)
                    });
                }
            }

        }
    };

});


world.afterEvents.entityHurt.subscribe((event) => {
    const { hurtEntity, damage, damageSource } = event;
    if (hurtEntity.typeId === "spimton:weeper" && hurtEntity.getProperty("spimton:phase") == 2) {
        const RecievedDamage = damage;
        const damageAbsorbed = hurtEntity.getDynamicProperty("spimton:weeper_transition_absorption") ?? 0;
        hurtEntity.setDynamicProperty("spimton:weeper_transition_absorption", damageAbsorbed + RecievedDamage);
        hurtEntity.getComponent("health").setCurrentValue(hurtEntity.getComponent('health').currentValue + RecievedDamage)

        if (damageAbsorbed + RecievedDamage > WeeperConfig.forceTransitionDamage) {
            hurtEntity.setProperty("spimton:forced_phase_2", true)
        }
    }
    if (hurtEntity.typeId === "spimton:weeper" && hurtEntity.getProperty("spimton:phase") == 3 && hurtEntity.getProperty("spimton:armor_color") == 1) {
        const RecievedDamage = damage;
        const damageAbsorbed = hurtEntity.getDynamicProperty("spimton:weeper_impulse_absorption") ?? 0;
        hurtEntity.setDynamicProperty("spimton:weeper_impulse_absorption", damageAbsorbed + RecievedDamage);

    }
    if (damageSource.cause === "lightning") {
        const Champions = hurtEntity.dimension.getEntities({ location: hurtEntity.location, maxRange: 32, type: "spimton:justice_champion" });
        for (const champion of Champions) {
            champion.addEffect("instant_health", 1, { amplifier: 0 })
        };
    }
    if (hurtEntity.typeId === "spimton:weeper" && hurtEntity.getProperty("spimton:phase") == 1) {
        const weeperArrowAdaptation = hurtEntity.getDynamicProperty("spimton:weeper_arrow_adaptation") ?? 0;
        if (damageSource.damagingProjectile && damageSource.damagingEntity) {

            if (damageSource.damagingEntity.hasTag("spimton:weeper_target") && weeperArrowAdaptation < WeeperConfig.projectileDodge.projectileHitCount) hurtEntity.setDynamicProperty("spimton:weeper_arrow_adaptation", weeperArrowAdaptation + 1);
        }
    }


})


world.afterEvents.projectileHitEntity.subscribe((event) => {
    const projectile = event.projectile;
    const target = event.getEntityHit().entity;
    switch (projectile.typeId) {
        case "spimton:weeper_heal":
            const weeperPowerup = target.getDynamicProperty("spimton:weeper_powerup") ?? 0;
            target.setDynamicProperty("spimton:weeper_powerup", weeperPowerup + 1);

            break;
        case "spimton:fist_of_the_north_star":
            projectile.dimension.createExplosion(projectile.location, WeeperConfig.fotnsBaseRadius + projectile.getProperty("spimton:powerup") * WeeperConfig.fotnsRadiusMult, { breaksBlocks: world.gameRules.mobGriefing, source: projectile })
            projectile.runCommand('function mob/weeper/nuclear_blast')
            projectile.remove()

    }

})

world.afterEvents.projectileHitBlock.subscribe((event) => {
    const projectile = event.projectile;
    switch (projectile.typeId) {
        case "spimton:fist_of_the_north_star":
            projectile.dimension.createExplosion({ x: projectile.location.x, y: projectile.location.y + 1, z: projectile.location.z }, WeeperConfig.fotnsBaseRadius + projectile.getProperty("spimton:powerup") * WeeperConfig.fotnsRadiusMult, { breaksBlocks: world.gameRules.mobGriefing, source: projectile })
            projectile.runCommand('function mob/weeper/nuclear_blast')
            projectile.remove()

    }

})

function damageCapCalculation(damage, damageCap, damageCapReduction, hardDamageCap = false) {
    let newDamage = damage;
    if (damage >= damageCap) {
        if (!hardDamageCap) {
            newDamage = damageCap - (damageCap / damageCapReduction) + (damage / damageCapReduction);
        }
        else newDamage = damageCap;
    }
    return newDamage;
}


