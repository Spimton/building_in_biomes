//Configuration variables

export const ConfigItems = {
    repairGauntlet: -5, //Default -5
    repairRoyalSpear: -3, //Default -3
    championLeggingsKBX: 2,
    championLeggingsKBY: -0.5,
    championBootsKBX: 0.1,
    championBootsKBY: 1,
    steelTargeSpeed: 1.225,
    steelTargeDash: 10,
    goldTargeSpeed: 0.67,
    goldTargeDash: 5,
    chargeTargeSpeed: 0.15,
    chargeTargeDashHit: 2,
    chargeTargeKnockbackXZ: 2,
    chargeTargeKnockbackY: 0.5,
    chargeTargeDamage: 5,
    sunTargeSpeed: 0.2,
    sunTargeDash: 1,
    chargeTarge2Speed: 0.25,
    chargeTarge2DashHit: 30,
    chargeTarge2KnockbackXZ: 2,
    chargeTarge2KnockbackY: 1,
    chargeTarge2Damage: 10,
    steelTargeReduction: 0.8,
    goldTargeReduction: 0.6,
    chargeTargeReduction: 0.7,
    chargeTargeDashHurt: 20,
    sunTargeReduction: 0.5,
    sunTargeSetonFire: 5,
    sunTargeFireDash: 10,
    chargeTarge2Reduction: 0.3,
    chargeTarge2DashHurt: 10,
    chargeTarge2KnockbackHurtXZ: 1.65,
    chargeTarge2KnockbackHurtY: 0.3,
    steelTargeBlockArc: -0.5,
    goldTargeBlockArc: -0.26,
    chargeTargeBlockArc: 0,
    chargeTarge2BlockArc: 0.66,
    sunTargeBlockArc: -0.26,
    tastyBoneDamage: 1,
    tastyBoneWolves: 3,
    imperialSpearDur: 75,
    imperialSpearAmp: 1,
    agoSpearDur: 5,
    chronosStaffMod: 20,
    splosionStaffChance: 0.5,
    meatMalletChance: 0.6,
    platinumGauntletStrongBlast: 4,
    platinumGauntletBlast: 2,
    platinumGauntletDurabilityLoss: 10,
    championChestplateKnockback: -3,
    championChestplateDamage: 5,
    championHelmetKnockback: 1,
    championHelmetDamage: 5,
    antiqueAllyChance: 0.6,
    nethengeicAllyChance: 0.6,
    celerityGauntletDamageB: 50,
    celerityGauntletKHoriz: 2.5,
    celerityGauntletKVert: 0.5,
    celerityGauntletDamage: 10,
    celerityGauntletKHorizB: -2.5,
    celerityGauntletKVertB: 0.35,
    blackKnife: {
        attack1: {
            duarbility: 9,
            cooldown: 47,
            knockbackXZ: 5,
            knockbackY: 0.15
        },
        attack2: {
            teleport: 20,
            cooldown: 201,
            durability: 33
        },
        attack3: {
            range: 6,
            damage: 12,
            cooldown: 102,
            durability: 6
        },
        attack4: {
            range: 12,
            damage: 6,
            cooldown: 102,
            durability: 6
        },
        attack5: {
            cooldown: 66,
            durability: 3
        },
        attack6: {
            cooldown: 660,
            durability: 66,
            teleport: 15
        },
        hpDamage: 0.066,
        erasePrc: 0.33,
        eraseDur: 666,
        eraseHealth: 167,
        eraseDamage: 66
    },
    krisMult: 30,
    silverSwordDamage: 4,
    darkenedSlicerMult: 0.9,
    blackKrisMult: 2.5,
    antiqueAllyHit: 0.35,
    nethengeicAllyHit: 0.35,
    guretozawordo: {
        metallicore: {
            effectDuration: 300,
            cooldown: 13,
            damageApplied: 1.997,
            treshold: 10,
            killAmp: 5
        },
        baleful: {
            effectDuration: 300,
            fireDuration: 5,
            cooldown: 13,
            damageApplied: 1.997,
            treshold: 10,
            killRange: 12.25,
            killRed: 20

        }
    },
    spear: {
        whispering: {
            killcount: 12,
            freezingDamage: 6,
            proceedTreshold: 0.1225,
            proceedDamage: 19.97
        },
        luck: {
            killcount: 8,
            pluckTreshold: 0.1997,
            pluckDamage: 21,
            luckChance: 40
        }
    },
    soulArtifacts: {
        solSwordMult: 0.66,
        maxSouls: 50,
        healtMod: 10,
        harvester: {
            defaultSouls: 10,
            damageScale: 20,
            rangeScale: 0.3,
            rangeAdd: 3,
            defaultRange: 6,
            defaultDamage: 10,
            defaultScale: 1.225
        },
        materializer: {
            defaultSouls: 10,
            bridgeScale: 2,
            defaultLength: 20
        },
        soulHealer: {
            defaultSouls: 10,
            rangeScale: 0.6,
            healScale: 1.997,
            healLScale: 1.225,
            defaultDistance: 6,
            defaultHeal: 10,
            defaultHealL: 10
        },
        shadowShifter: {
            defaultSouls: 10,
            defaultDistance: 10,
            defaultDur: 10,
            durMod: 30
        }
    },
    justiceHammer: {
        blastMultiplier: 1 / 20,
        cooldownMult: 0.75,
        cooldownBase: 1.225,
        blastGrief: true,
        speedBase: 0,
        speedMod: 1.997,
        blastRadius: 1.225,
        minimumUseTicks: 5
    },
    meatMalletAccept: [],
    totemConfig: {
        totemVision: {
            // Maximum amount of time the item can be charged.
            maxChargeSeconds: 10,
            // 1 second charging = 0.5 seconds spectator.
            spectatorSecondsPerChargeSecond: 1,
            // 1 charged second = 1 XP level.
            xpLevelsPerChargeSecond: 2,
            // 1 charged second = 1 second cooldown.
            cooldownSecondsPerChargeSecond: 3,
            // Dynamic property names.
            properties: {
                active: "spimton:spectator_active",
                time: "spimton:spectator_time",
                previousGameMode: "spimton:previous_gamemode",
                previousLocation: "spimton:previous_location",
                previousDimension: "spimton:previous_dimension",
                chargeTime: "spimton:totem_vision_charge_time"
            },
            spectatorMinY: {
                "minecraft:overworld": -64,
                "minecraft:nether": 0,
                "minecraft:the_end": -40
            }
        },
        totemDevotion: {
            maxChargeSeconds: 10,
            protectionSecondsPerChargeSecond: 2,
            xpLevelsPerChargeSeconds: 1,
            cooldownSecondsPerChargeSecond: 6,
            properties: {
                chargeTime: "spimton:totem_devotion_charge_time",
                active: "spimton:death_protection_active",
                preventedDeaths: "spimton:prevented_deaths_totem"
            },
            deathProtectionBypassSource: [
                "override",
                "void",
                "selfDestruct"
            ]
        },
        totemLuxury: {
            maxRadius: 25
        }
    },
    beverageConfig: {
        muggedBeverageConfig: {
            drunkConfig: {
                weakMuggedDrunk: {
                    duration: 180,//1800 max
                    interval: 10,
                    maxPower: 0.1
                },
                mediumMuggedDrunk: {
                    duration: 240,//2400 max
                    interval: 10,
                    maxPower: 0.1225
                },
                strongMuggedDrunk: {
                    duration: 600, // 3000 max
                    interval: 5,
                    maxPower: 0.1225
                }
            }
        },
        bottledBeverageConfig: {
            drunkConfig: {
                redWineDrunk: {
                    duration: 250,
                    interval: 10,
                    maxPower: 0.15
                },
                whiteWineDrunk: {
                    duration: 200,
                    interval: 12,
                    maxPower: 0.1
                },
                ciderDrunk: {
                    duration: 100,
                    interval: 8,
                    maxPower: 0.075
                },
                lagerDrunk: {
                    duration: 100,
                    interval: 15,
                    maxPower: 0.1
                },
                aleDrunk: {
                    ale_1_drunk: {
                        duration: 200,
                        interval: 5,
                        maxPower: 0.05
                    },
                    ale_2_drunk: {
                        duration: 90,
                        interval: Math.floor(Math.random() * 10),
                        maxPower: 0.05
                    },
                    ale_3_drunk: {
                        duration: 105,
                        interval: 8,
                        maxPower: 0.15
                    },
                    ale_4_drunk: {
                        duration: 120,
                        interval: 4,
                        maxPower: 0.1
                    },
                    ale_5_drunk: {
                        duration: 105,
                        interval: 4,
                        maxPower: 0.15
                    },
                    ale_6_drunk: {
                        duration: 180,
                        interval: 5,
                        maxPower: 0.075
                    }
                },
                vodkaDrunk: {
                    duration: 300,
                    interval: 5,
                    maxPower: 0.075
                }
            }
        }
    }


}


export const ConfigEntity = {
    weeperConfig: {
        hardDamageCap: false,
        damageCap: 30,
        damageCapReduction: 6.6,
        phase1Height: 12,
        phase2Height: 4,
        fotnsPercDamage: 0.1997,
        electricArmorReduction: 1.997,
        damageCapBypassSource: [
            "none",
            "override",
            "void",
            "selfDestruct"
        ],
        initialExplosionRadius: 12.25,
        powerupRate: 4,
        forceTransitionDamage: 45,
        fotnsBaseRadius: 6,
        fotnsRadiusMult: 0.33,
        fotnsDamageMult: 0.5,
        arrivederciCount: 4,
        arrivederciDist: 0.8,
        jaronaSpeed: 0.1997,
        jaronaDuration: 20,
        jaronaDamage: 18,
        shockwaveBaseRadius: 6.6,
        shockwaveRadiusMultiplier: 0.1997,
        shockwaveBaseDamage: 19.97,
        shockwaveHpDamage: 0.1225,
        shockwaveDamageMultiplier: 3.3,
        shochwaveDistanceDamageModifier: 0.035,
        shockwaveDistanceKnockbackModifier: 2,
        creeperDamageMultiplier: 5,
        creepieDamageMultiplier: 1,
        projectileDodge: {
            detectionRange: 8,
            dodgeRadius: 1.2,
            predictionTime: 1.0,
            dodgeStrength: 1.225,
            cooldown: 66,
            projectileHitIncrease: 0.1,
            projectileHitBase: 0.4,
            projectileHitCount: 6
        },
        vizierStrafe: 0.66,
        tntStrafe: 1.225,
        maxHpDamageMultiplier: 3



    },
    archshamanConfig: {
        maxRandomBayRadius: 32,
        randomBayInterval: 20,
        minRandomBayRadius: 8,
        archieFogRange: 64,
        knockbackRange: 7,
        knockbackDamage: 6,
        knockbackImpulse: 1.225,
        knockbackYImpulse: 0.35,
        knockbackHpDamage: 0.1225,
        counterAddDamage: 3,
        counterDamageCause: "thorns",
        counterHpDamage: 0.1225,
        counterBypassSource: [
            "none",
            "override",
            "void",
            "selfDestruct"
        ],
        maxHpDamageMultiplier: 3

    },
    championConfig: {
        rangedDamageBypassSource: [
            "none",
            "override",
            "void",
            "selfDestruct"
        ],
        rangedReductionMinimumDistance: 12.25,
        rangedReductionMinimumDamage: 0.66,
        rangedReductionMinimumMultiplier: 0.1225,
        rangedReductionPerBlock: 0.066,
        rangedDamageMinimumMultiplierAllow: true,
        proportionalReduction: false,
        rangedSubtractionPerBlock: 1.225,
        meleeHpDamage: 0.1225,
        meleeBaseDamage: 16,
        meleeAdditionalDamage: 2,
        maxHpDamageMultiplier: 3

    }
}