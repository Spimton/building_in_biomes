import { world, system, DimensionTypes, EntityProjectileComponent, CustomCommandParamType, CommandPermissionLevel, CustomCommandError, CustomCommandStatus, GameMode } from '@minecraft/server'
import { ConfigEntity } from "../CONFIG.js";
const ShamanConfig = ConfigEntity.archshamanConfig;
import { shootAroundHead } from "./weeper.js";
import { spawnSphereProjectiles, calculateFinalHpDamage } from "./projectiles.js";


function distance(min, max) {
    const value = min + ((max - min) * Math.random());
    return Math.random() > 0.5 ? value : -value;
}

system.runInterval(() => {
    const dimensionIds = DimensionTypes.getAll().map(
        dimensionType => world.getDimension(dimensionType.typeId)
    );
    for (const dimension of dimensionIds) {
        for (const entity of dimension.getEntities({
            type: "spimton:overgrown_archshaman"
        })) {

            const phase = entity.getProperty("spimton:phase")
            const randomChance = Math.random() * 3;
            if (phase >= randomChance) {
                const { x, y, z } = entity.location;
                const location = {
                    x: x + distance(ShamanConfig.minRandomBayRadius, ShamanConfig.maxRandomBayRadius),
                    y: y,
                    z: z + distance(ShamanConfig.minRandomBayRadius, ShamanConfig.maxRandomBayRadius)
                }
                entity.dimension.spawnEntity("spimton:fireball_spawner", location)


            }



        }



    }
}, ShamanConfig.randomBayInterval)


world.afterEvents.entityHurt.subscribe(dataa => {
    const { hurtEntity, damageSource, damage } = dataa;
    if (hurtEntity.typeId === "spimton:overgrown_archshaman") {
        const fireRes = hurtEntity.getEffect("fire_resistance");
        if (fireRes != undefined && damageSource.damagingEntity) {
            damageSource.damagingEntity.setOnFire(Math.ceil(fireRes.duration / 20), false)
            damageSource.damagingEntity.dimension.playSound("mob.ghast.fireball", damageSource.damagingEntity.location)
            damageSource.damagingEntity.clearVelocity();
            hurtEntity.removeEffect("fire_resistance");

        }
        if (damageSource.cause == "entityAttack" && hurtEntity.getProperty("spimton:is_countering") && damageSource.damagingEntity) {
            hurtEntity.setProperty("spimton:is_countering", false);
            hurtEntity.dimension.spawnParticle("spimton:arch_counter", hurtEntity.getHeadLocation());
            damageSource.damagingEntity.applyImpulse(KnockbackVector(hurtEntity, damageSource.damagingEntity, ShamanConfig.knockbackImpulse, ShamanConfig.knockbackRange, ShamanConfig.knockbackYImpulse));
            damageSource.damagingEntity.applyDamage(damage + ShamanConfig.counterAddDamage + damageSource.damagingEntity.getComponent("health").effectiveMax * ShamanConfig.counterHpDamage, { damagingEntity: hurtEntity, cause: ShamanConfig.counterDamageCause });
            damageSource.damagingEntity.setOnFire(damage, true);
            const ah = hurtEntity.getComponent("health");
            const healthtoset = ah.currentValue + damage > ah.effectiveMax ? ah.effectiveMax : ah.currentValue + damage;
            ah.setCurrentValue(healthtoset);
        };
    }
});
world.afterEvents.projectileHitEntity.subscribe(data => {

    const { projectile } = data;
    const hitEntity = data.getEntityHit().entity;
    if (hitEntity.typeId === "spimton:overgrown_archshaman" && hitEntity.getProperty("spimton:is_countering")) {
        console.warn("Counter Activating");
        const owner = data.source;
        if (owner) {
            hitEntity.setProperty("spimton:is_countering", false);
            const pos = owner.location;
            const direction = owner.getViewDirection();
            const distance = 1.5;

            const targetPos = {
                x: pos.x - direction.x * distance,
                y: pos.y,
                z: pos.z - direction.z * distance
            };

            hitEntity.teleport(targetPos, {
                facingLocation: pos
            });
            owner.dimension.playSound("sfx.nothingpersonel", owner.getHeadLocation());
            hitEntity.playAnimation("animation.archshaman.roaring");
            system.runTimeout(() => {
                hitEntity.dimension.spawnParticle("spimton:arch_skill", { x: hitEntity.getHeadLocation().x, z: hitEntity.getHeadLocation().z, y: hitEntity.location.y + 0.1225 });
                const entitiestoFind = hitEntity.dimension.getEntities({ location: hitEntity.location, maxDistance: ShamanConfig.knockbackRange, excludeFamilies: ["spimton:archshaman", "inanimate"] });
                for (const targeted of entitiestoFind) {
                    const healthC = targeted.getComponent("health").effectiveMax;
                    targeted.applyDamage(ShamanConfig.knockbackDamage + healthC * ShamanConfig.knockbackHpDamage, { damagingEntity: hitEntity, cause: "entityExplosion" });
                    targeted.applyImpulse(KnockbackVector(hitEntity, targeted, ShamanConfig.knockbackImpulse, ShamanConfig.knockbackRange, ShamanConfig.knockbackYImpulse))
                }
            }, 10)

        }
    };
    if (projectile.getComponent("type_family").hasTypeFamily("spimton:halo_reflect") && hitEntity.typeId === "spimton:arch_halo") {
        projectile.remove();
        console.warn("TRIGGER")

        //hitEntity.runCommand("say Deflected");
    }

});
world.afterEvents.dataDrivenEntityTrigger.subscribe(data => {
    const { entity, eventId } = data;
    if (entity.typeId === "spimton:overgrown_archshaman") {
        switch (eventId) {
            case "spimton:change_gooners":
                let goonPowerup = {
                    skirmisher: 0,
                    warlock: 0,
                    arsonist: 0,
                    hunter: 0,
                    other: 0
                }
                const goons = entity.dimension.getEntities({ location: entity.location, maxDistance: 33, families: ["spimton:archshaman_consumable"] })
                for (const goon of goons) {
                    if (goon.typeId === "spimton:overgrown_skirmisher") goonPowerup.skirmisher++;
                    else if (goon.typeId === "spimton:overgrown_warlock") goonPowerup.warlock++;
                    else if (goon.typeId === "spimton:overgrown_arsonist") goonPowerup.arsonist++;
                    else if (goon.typeId === "spimton:overgrown_hunter") goonPowerup.hunter++;
                    else goonPowerup.other++;
                    goon.dimension.spawnParticle("spimton:deltarune_explosion_multiple", { x: goon.location.x, y: goon.location.y + 1, z: goon.location.z });
                    goon.dimension.playSound("sfx.deltarune_boom", goon.location)
                    goon.remove();
                };
                entity.addEffect("resistance", 40 * (goonPowerup.skirmisher + goonPowerup.hunter + 1), { amplifier: 1 + goonPowerup.warlock })
                entity.addEffect("fire_resistance", 40 * (goonPowerup.arsonist + 1))
                break;
            case "spimton:roar_trigger":
                system.runTimeout(() => {
                    entity.dimension.spawnParticle("spimton:arch_skill", { x: entity.getHeadLocation().x, z: entity.getHeadLocation().z, y: entity.location.y + 0.1225 });
                    const entitiestoFind = entity.dimension.getEntities({ location: entity.location, maxDistance: ShamanConfig.knockbackRange, excludeFamilies: ["spimton:archshaman", "inanimate"] });
                    for (const targeted of entitiestoFind) {
                        const healthC = targeted.getComponent("health").effectiveMax;
                        const hpDamage = healthC * ShamanConfig.knockbackHpDamage;
                        targeted.applyDamage(calculateFinalHpDamage(ShamanConfig.knockbackDamage, hpDamage, ShamanConfig.maxHpDamageMultiplier), { damagingEntity: entity, cause: "entityExplosion" });
                        targeted.applyImpulse(KnockbackVector(entity, targeted, ShamanConfig.knockbackImpulse, ShamanConfig.knockbackRange, ShamanConfig.knockbackYImpulse))
                    }
                }, 30)
                break;
            case "spimton:counter_trigger":
                system.runTimeout(() => {
                    entity.setProperty("spimton:is_countering", true);
                }, 10);
                system.runTimeout(() => {
                    entity.setProperty("spimton:is_countering", false);
                }, 50)
                break;
        }
    }
    if (entity.typeId === "spimton:arch_pillar") {
        switch (eventId) {
            case "spimton:add_size_1":
                system.runTimeout(() => {
                    shootAroundHead(entity.dimension, entity.getHeadLocation(), 4, "spimton:arch_pillar_bolt", 1, 0, 0.66)
                }, 40)
                break;
            case "spimton:add_size_2":
                system.runTimeout(() => {
                    shootAroundHead(entity.dimension, entity.getHeadLocation(), 4, "spimton:arch_pillar_bolt", 1, 0, 0.66)
                }, 40)
                break;
        }
    }
})




function KnockbackVector(entity1, entity2, basemagnitude, maxdistance, yMagnitude) {
    const p1 = entity1.location;
    const p2 = entity2.location;

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dz = p2.z - p1.z;

    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (distance >= maxdistance) return { x: 0, y: 0, z: 0 };

    let magnitude;

    if (distance > 1) {
        magnitude = basemagnitude * (maxdistance + 1 - distance);
    }
    else {
        magnitude = basemagnitude * maxdistance + 1;
    }
    if (distance === 0) return { x: 0, y: yMagnitude * 3, z: 0 };
    return {
        x: (dx / distance) * magnitude,
        y: (dy / distance) * magnitude,
        z: (dz / distance) * magnitude
    };
}

system.afterEvents.scriptEventReceive.subscribe((event) => {
    if (event.id !== "spimton:bombardment") return;

    const entity = event.sourceEntity;

    if (!entity?.isValid) {
        console.warn("Bombardment requires a valid source entity!");
        return;
    }

    const message = event.message.trim();

    // Parse optional JSON.
    let config = {};

    if (message.length > 0) {
        try {
            config = JSON.parse(message);

            if (
                !config ||
                typeof config !== "object" ||
                Array.isArray(config)
            ) {
                throw new Error("Expected a JSON object.");
            }
        } catch (error) {
            console.warn(`Bombardment JSON error: ${error.stack ?? error}`);
            return;
        }
    }

    const getNumber = (key, fallback) =>
        typeof config[key] === "number" &&
            Number.isFinite(config[key])
            ? config[key]
            : fallback;

    // Entity ID is now supplied separately below.
    const entityId = config.entityId ?? "minecraft:arrow";

    spawnSphereProjectiles(
        entity,
        getNumber("number", 1),
        getNumber("speed", 1),
        getNumber("radius", 10),
        getNumber("delay", 1),
        entityId,
        getNumber("angle", 0),
        getNumber("rotation", 0)
    );
});

