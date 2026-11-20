import { world, system, DimensionTypes, EntityProjectileComponent, CustomCommandParamType, CommandPermissionLevel, CustomCommandError, CustomCommandStatus, GameMode } from '@minecraft/server'
import { ConfigEntity } from "../CONFIG.js";
const ShamanConfig = ConfigEntity.archshamanConfig;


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
    const { hurtEntity, damageSource } = dataa;
    if (hurtEntity.typeId === "spimton:overgrown_archshaman") {
        const fireRes = hurtEntity.getEffect("fire_resistance");
        if (fireRes != undefined && damageSource.damagingEntity) {
            damageSource.damagingEntity.setOnFire(Math.ceil(fireRes.duration / 20), false)
            damageSource.damagingEntity.dimension.playSound("mob.ghast.fireball", damageSource.damagingEntity.location)
            damageSource.damagingEntity.clearVelocity();
            hurtEntity.removeEffect("fire_resistance");

        }
    }
})
world.afterEvents.projectileHitEntity.subscribe(data => {

    const { projectile } = data;
    const hitEntity = data.getEntityHit().entity;
    if (projectile.getComponent("type_family").hasTypeFamily("spimton:halo_reflect") && hitEntity.typeId === "spimton:arch_halo") {
        projectile.remove();
        console.warn("TRIGGER")

        //hitEntity.runCommand("say Deflected");
    }

})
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
        }
    }
})